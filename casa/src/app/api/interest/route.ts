import { relay } from '@/lib/relay'

export async function POST(request: Request) {
  return relay(request, {
    form: 'interest',
    path: '/api/favstar/interest',
    maxBytes: 8 * 1024,
    notConnected: 'Sign-up is not connected on this deployment yet.',
    ok: () => ({ status: 'stored' }),
  })
}
