import { relay } from '@/lib/relay'

// A new listing waits for staff review. The reply carries only its reference.
export async function POST(request: Request) {
  return relay(request, {
    form: 'listing',
    path: '/api/favstar/listings',
    maxBytes: 16 * 1024,
    notConnected: 'Listing is not connected on this deployment yet.',
    ok: (body) => {
      const id = Number(body.id)
      return Number.isSafeInteger(id) && id > 0 ? { status: 'pending', ref: `FS-${id}` } : { status: 'pending' }
    },
  })
}
