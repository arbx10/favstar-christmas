import { NextResponse } from 'next/server'
import { apiConfigured, apiFetch } from '@/lib/api'

export const dynamic = 'force-dynamic'

// For uptime checks. The API has no public address, so this is the only way
// to see from outside whether the site, the API and the database are up.
// It says up or down and nothing else.
export async function GET() {
  const reply = (api: 'up' | 'down', database: 'up' | 'down' | 'unknown') =>
    NextResponse.json(
      { status: api === 'up' && database === 'up' ? 'ok' : 'degraded', api, database },
      { status: api === 'up' && database === 'up' ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
    )
  if (!apiConfigured()) return reply('down', 'unknown')
  try {
    const res = await apiFetch('/health/db', { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    if (res.ok) return reply('up', 'up')
    // Only the API itself says "database down"; a 503 from anything in front
    // of it (a container that failed to start) means the API is down.
    const body = (await res.json().catch(() => ({}))) as { database?: unknown }
    if (res.status === 503 && body.database === 'down') return reply('up', 'down')
    return reply('down', 'unknown')
  } catch {
    return reply('down', 'unknown')
  }
}
