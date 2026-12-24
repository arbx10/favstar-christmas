// Server only. One way to reach the Fav Star API.
//
// On Cloudflare the site Worker calls the API Worker through the service
// binding FAVSTAR_API: no public URL, nothing else can call it. Anywhere else
// (Docker, `next start`) it calls FAVSTAR_API_URL. When both exist, the URL
// wins: that is how a local Cloudflare preview reaches a local API.
//
// Every call carries the visitor's address as X-Favstar-Client, so the API
// can rate-limit each visitor rather than the site as a whole. The address is
// only read where it can be trusted: CF-Connecting-IP on Cloudflare, or the
// first X-Forwarded-For hop when FAVSTAR_TRUST_PROXY=1 says a proxy sets it.
import { headers } from 'next/headers'

type Fetcher = { fetch: (input: string | URL | Request, init?: RequestInit) => Promise<Response> }
type RateLimiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> }
export type FavstarEnv = { FAVSTAR_API?: Fetcher; FORM_LIMITER?: RateLimiter }

// The binding ignores the host name; a fetch needs some absolute URL.
const BINDING_ORIGIN = 'https://favstar-api.internal'

// Our own build targets Cloudflare. This download does not, so there is none.
export function cloudflareEnv(): FavstarEnv | null {
  return null
}

const apiUrl = () => (process.env.FAVSTAR_API_URL || '').replace(/\/+$/, '')

export function apiConfigured(): boolean {
  return Boolean(apiUrl() || cloudflareEnv()?.FAVSTAR_API)
}

export function visitorAddress(h: Headers): string {
  if (cloudflareEnv()) return (h.get('cf-connecting-ip') || '').trim()
  if (process.env.FAVSTAR_TRUST_PROXY === '1') return (h.get('x-forwarded-for') || '').split(',')[0].trim()
  return ''
}

async function currentVisitor(): Promise<string> {
  try {
    return visitorAddress(await headers())
  } catch {
    return '' // outside a request, for example during a build
  }
}

export type ApiInit = RequestInit & { next?: { revalidate?: number } }

export async function apiFetch(path: string, init: ApiInit = {}, visitor?: string): Promise<Response> {
  const h = new Headers(init.headers)
  const address = visitor ?? (await currentVisitor())
  if (address) h.set('X-Favstar-Client', address)
  else h.delete('X-Favstar-Client')
  const base = apiUrl()
  if (base) return fetch(`${base}${path}`, { ...init, headers: h })
  const binding = cloudflareEnv()?.FAVSTAR_API
  if (!binding) throw new Error('The Fav Star API is not configured.')
  const { next: _next, ...rest } = init
  return binding.fetch(new URL(path, BINDING_ORIGIN), { ...rest, headers: h })
}
