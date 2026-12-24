import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { InterestForm } from '@/components/InterestForm'
import { ListedBy } from '@/components/ListingCard'
import { CheckStar } from '@/components/Star'
import { MANDATE_LABELS, STANDARD_LABELS, bhkLabel, formatDate, getListing, priceLine } from '@/lib/listings'

export const dynamic = 'force-dynamic'

// Never cached: a withdrawn or expired listing must vanish at once. cache()
// shares one lookup between the metadata and the page in a request.
const lookup = cache((ref: string) => getListing(ref))

type Params = { params: Promise<{ ref: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { listing } = await lookup((await params).ref)
  return { title: listing ? listing.title : 'Listing' }
}

export default async function ListingPage({ params }: Params) {
  const ref = (await params).ref
  const { listing, source, error } = await lookup(ref)
  if (error) {
    return (
      <section className="section">
        <div className="wrap stack">
          <h1 className="title">Listing</h1>
          <p className="notice" role="alert">{error}</p>
          <p><Link className="more" href="/search">Back to search</Link></p>
        </div>
      </section>
    )
  }
  if (!listing) notFound()

  const facts: [string, string][] = [
    ['Deal', listing.transaction === 'sale' ? 'For sale' : listing.transaction === 'rent' ? 'For rent' : ''],
    ['Segment', listing.asset === 'commercial' ? 'Commercial' : listing.asset === 'residential' ? 'Residential' : ''],
    ['Type', listing.propertyType],
    ['Size', bhkLabel(listing.bhk)],
    ['Carpet area', listing.areaSqft ? `${listing.areaSqft.toLocaleString('en-IN')} sq ft` : ''],
    ['Seats', listing.seats ? listing.seats.toLocaleString('en-IN') : ''],
    ['Furnishing', listing.furnishing],
    ['Building', listing.buildingName],
    ['Locality', listing.locality ? `${listing.locality}, Mumbai` : ''],
    ['Space', STANDARD_LABELS[listing.standardState] || ''],
    ['Listed on', formatDate(listing.listedOn)],
  ].filter(([, v]) => v) as [string, string][]

  const lister = listing.source === 'favstar' ? listing.lister : null
  return (
    <section className="section">
      <div className="wrap stack">
        <p className="eyebrow"><Link href="/search">Search</Link> / Listing</p>
        <h1 className="title">{listing.title}</h1>
        <p className="price">{priceLine(listing)}</p>
        <div className="chips">
          {listing.rentToBuy ? <span className="chip">Rent to buy possible</span> : null}
          {listing.standardState === 'standard_ready' ? <span className="chip">Standard ready</span> : null}
        </div>
        {source === 'sample' ? (
          <p className="notice small">This is a sample listing with an invented building. Live listings are not connected yet.</p>
        ) : null}
        {!listing.active ? (
          <p className="notice small">We have not seen this listing in the market for a while. It may no longer be available.</p>
        ) : null}
        {listing.source === 'market' ? <ListedBy listing={listing} /> : null}
        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        {listing.description ? <p className="column description">{listing.description}</p> : null}
        {lister ? (
          <div className="card column stack">
            <h2 className="subtitle">Who listed it</h2>
            <p>
              {lister.role === 'owner' ? 'The owner' : 'A broker'}
              {lister.name ? `: ${lister.name}` : ''}
              {lister.role === 'broker' && lister.firm ? `, ${lister.firm}` : ''}.
            </p>
            <p className="small">{MANDATE_LABELS[lister.mandate]}.</p>
            {lister.role === 'broker' && lister.rera ? (
              <p className="small">MahaRERA number, as stated by the broker: {lister.rera}.</p>
            ) : null}
            <p><CheckStar label="Not checked by Fav Star yet" /></p>
          </div>
        ) : null}
        <p className="small column">
          {listing.source === 'favstar'
            ? 'The lister wrote these details. Our staff read the listing before it went live. We have not checked the lister, the papers or the space. Verify everything before you pay or sign.'
            : 'Details come from broker market posts and are not checked by us. Verify everything before you pay or sign.'}
        </p>
        <div className="card column stack">
          <h2 className="subtitle">Ask about this place</h2>
          <p className="small">
            We pass your request on. We never show phone numbers or email addresses here.
          </p>
          <InterestForm
            service={listing.rentToBuy ? 'rent_to_buy' : 'join'}
            segment={listing.asset === 'commercial' ? 'commercial' : 'residential'}
            listingRef={listing.ref}
            cta="Send enquiry"
          />
        </div>
      </div>
    </section>
  )
}
