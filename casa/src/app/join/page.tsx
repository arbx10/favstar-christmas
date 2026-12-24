import type { Metadata } from 'next'
import { InterestForm } from '@/components/InterestForm'

export const metadata: Metadata = { title: 'Join' }

type Params = Promise<Record<string, string | string[] | undefined>>

export default async function Join({ searchParams }: { searchParams: Params }) {
  const raw = (await searchParams).listing
  const listing = (Array.isArray(raw) ? raw[0] : raw || '').slice(0, 64)
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">Join</p>
        <h1 className="title">{listing ? 'Ask about this place' : 'Join CASA'}</h1>
        <p>Brokers, owners, tenants, buyers and businesses are all welcome. We launch in Mumbai.</p>
        <div className="card">
          <InterestForm listingRef={listing} cta={listing ? 'Send enquiry' : 'Join'} />
        </div>
      </div>
    </section>
  )
}
