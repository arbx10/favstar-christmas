import Link from 'next/link'
import { CheckStar } from '@/components/Star'
import { bhkLabel, priceLine, type Listing } from '@/lib/listings'

export function listingFacts(listing: Listing): string[] {
  const facts = [
    listing.asset === 'commercial' ? 'Commercial' : '',
    listing.propertyType,
    bhkLabel(listing.bhk),
    listing.areaSqft ? `${listing.areaSqft.toLocaleString('en-IN')} sq ft` : '',
    listing.seats ? `${listing.seats.toLocaleString('en-IN')} seats` : '',
    listing.furnishing,
  ].filter(Boolean)
  // Market posts can repeat themselves, for example "Commercial · Commercial".
  return facts.filter((f, i) => facts.findIndex((g) => g.toLowerCase() === f.toLowerCase()) === i)
}

// Who posted it, and what we checked. Never a phone number or email.
export function ListedBy({ listing }: { listing: Listing }) {
  if (listing.source === 'favstar' && listing.lister) {
    const { role, name, firm } = listing.lister
    return (
      <p className="who">
        <span>
          {role === 'owner' ? 'Listed by the owner' : 'Listed by a broker'}
          {name ? `: ${name}` : ''}
          {role === 'broker' && firm ? `, ${firm}` : ''}
        </span>
        <CheckStar label="Lister not checked" />
      </p>
    )
  }
  if (listing.source === 'market') {
    return (
      <p className="who">
        <CheckStar label="Market post, not checked" />
      </p>
    )
  }
  return null
}

export function ListingCard({ listing, sample = false }: { listing: Listing; sample?: boolean }) {
  const href = `/listings/${encodeURIComponent(listing.ref)}`
  const facts = listingFacts(listing)
  const place = [listing.buildingName, listing.locality ? `${listing.locality}, Mumbai` : ''].filter(Boolean).join(', ')
  return (
    <article className="card listing stack">
      <div className="chips">
        {listing.transaction ? <span className="chip">{listing.transaction === 'sale' ? 'For sale' : 'For rent'}</span> : null}
        {listing.rentToBuy ? <span className="chip">Rent to buy</span> : null}
        {listing.standardState === 'standard_ready' ? <span className="chip">Standard ready</span> : null}
      </div>
      <h3>{sample ? listing.title : <Link href={href}>{listing.title}</Link>}</h3>
      {place ? <p className="small">{place}</p> : null}
      <p className="price">{priceLine(listing)}</p>
      {facts.length ? <p className="facts-line">{facts.join(' · ')}</p> : null}
      <ListedBy listing={listing} />
      <p>
        {sample ? (
          <Link className="more" href="/join">Join to hear when listings go live</Link>
        ) : (
          <Link className="more" href={href}>See details and ask</Link>
        )}
      </p>
    </article>
  )
}
