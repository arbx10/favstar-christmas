import type { Metadata } from 'next'
import { ListingForm } from '@/components/ListingForm'
import { CheckStar } from '@/components/Star'
import { apiConfigured } from '@/lib/api'
import { getLocalities } from '@/lib/listings'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'List a property',
  description: 'Owners and brokers can list a home or office in Mumbai. Staff review each listing.',
}

export default async function ListPage() {
  const connected = apiConfigured()
  const localities = connected ? await getLocalities() : []
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">List a property</p>
        <h1 className="title">List a home or office in Mumbai.</h1>
        <p>For owners, and for brokers with the owner’s mandate.</p>
        <p>Our staff read every listing before it goes live. A listing stays live for 30 days.</p>
        <p>
          Your name shows on the listing. Your phone and email never do.
        </p>
        <p className="who">
          <span>Until we can check listers, every listing shows</span>
          <CheckStar label="Lister not checked" />
        </p>
        <p className="small">Photos are not supported yet.</p>
        {connected ? (
          <ListingForm localities={localities} />
        ) : (
          <p className="notice">Listing is not connected on this deployment yet.</p>
        )}
      </div>
    </section>
  )
}
