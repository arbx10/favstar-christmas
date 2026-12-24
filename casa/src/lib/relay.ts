// Server only. The browser never talks to the API: forms post here, and this
// relay checks size, the honeypot and a per-visitor limit before passing the
// body on through apiFetch.
import { NextResponse } from 'next/server'
import { apiConfigured, apiFetch, cloudflareEnv, visitorAddress } from '@/lib/api'

const WINDOW_MS = 10 * 60 * 1000
const PER_WINDOW = 5
const hits = new Map<string, number[]>()

// Fallback limiter for `next start` and Docker: one process, in memory.
function allowLocally(key: string, now: number): boolean {
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS)
  if (recent.length >= PER_WINDOW) return false
  recent.push(now)
  hits.set(key, recent)
  if (hits.size > 10000) hits.clear()
  return true
}

// On Cloudflare the FORM_LIMITER binding counts across every isolate.
// Without a trusted address there is no fair key: one shared bucket would let
// one person lock everyone else out. The API's own limit still applies then.
export async function allowVisitor(form: string, address: string): Promise<boolean> {
  if (!address) return true
  const limiter = cloudflareEnv()?.FORM_LIMITER
  if (limiter) {
    try {
      return (await limiter.limit({ key: `${form}:${address}` })).success
    } catch {
      return true // a limiter outage must not take the forms down
    }
  }
  return allowLocally(`${form}:${address}`, Date.now())
}

export async function readCapped(request: Request, maxBytes: number): Promise<string | null> {
  const declared = Number(request.headers.get('content-length') || 0)
  if (!Number.isFinite(declared) || declared > maxBytes) return null
  if (!request.body) return ''
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBytes) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }
  const joined = new Uint8Array(total)
  let at = 0
  for (const c of chunks) {
    joined.set(c, at)
    at += c.byteLength
  }
  return new TextDecoder().decode(joined)
}

type RelayOptions = {
  form: string // limiter bucket, for example "interest"
  path: string // API path, for example "/api/favstar/interest"
  maxBytes: number
  notConnected: string // shown when no API is configured
  ok: (body: Record<string, unknown>) => Record<string, unknown> // what the browser may see
}

const json = (body: unknown, status: number) => NextResponse.json(body, { status })

export async function relay(request: Request, options: RelayOptions): Promise<NextResponse> {
  if (!apiConfigured()) return json({ detail: options.notConnected }, 503)
  const text = await readCapped(request, options.maxBytes)
  if (text === null) return json({ detail: 'Request too large.' }, 413)

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return json({ detail: 'Request must be JSON.' }, 422)
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return json({ detail: 'Request must be a JSON object.' }, 422)
  }
  // Hidden field: people never fill it, simple bots do. Pretend success.
  if ((parsed as Record<string, unknown>).website) return json({ status: 'stored' }, 201)

  const address = visitorAddress(request.headers)
  if (!(await allowVisitor(options.form, address))) {
    return json({ detail: 'Too many requests. Please try again in a few minutes.' }, 429)
  }
  try {
    const res = await apiFetch(
      options.path,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: text,
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
      },
      address,
    )
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>
    if (res.ok) return json(options.ok(body), res.status)
    // Validation messages are written for people; anything else stays vague.
    const detail = res.status === 422 && typeof body.detail === 'string' ? body.detail : ''
    if (res.status === 429) return json({ detail: 'Too many requests. Please try again in a few minutes.' }, 429)
    if (res.status === 413) return json({ detail: 'Request too large.' }, 413)
    return json({ detail: detail || 'Could not save right now. Please try again.' }, res.status === 422 ? 422 : 503)
  } catch {
    return json({ detail: 'Could not save right now. Please try again.' }, 503)
  }
}
