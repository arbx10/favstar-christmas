import Link from 'next/link'
import { SearchForm } from '@/components/Chrome'
import { ListingCard } from '@/components/ListingCard'
import { searchListings } from '@/lib/listings'

// Render per request, so a build with no API never freezes sample cards into
// the page. Off Cloudflare, the search itself is cached for a minute.
export const dynamic = 'force-dynamic'

const PILLARS = [
  { href: '/search?transaction=sale&segment=residential', eyebrow: 'Buy', title: 'Homes for sale', text: 'Search flats across Mumbai by locality, size and budget.' },
  { href: '/rent-to-buy', eyebrow: 'Rent to buy', title: 'Rent now, own later', text: 'Planned: move in as a tenant, then buy. Not on offer yet.' },
  { href: '/commercial', eyebrow: 'Commercial', title: 'Offices and shops', text: 'Ready offices on flexible terms, for sale or lease.' },
  { href: '/list', eyebrow: 'List', title: 'List a property', text: 'Owners and brokers list homes and offices. Our staff review each one.' },
]

export default async function Home() {
  const { listings, source, error } = await searchListings({}, 6, { revalidate: 60 })
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <h1>Find your space. Know who is behind it.</h1>
          <p className="lead">Homes and offices in Mumbai. Buy, rent to buy or lease.</p>
          <div className="card">
            <SearchForm />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid">
          {PILLARS.map((p) => (
            <div key={p.href} className="card ruled stack">
              <p className="eyebrow">{p.eyebrow}</p>
              <h2 className="subtitle">{p.title}</h2>
              <p>{p.text}</p>
              <p><Link className="more" href={p.href}>Explore</Link></p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap stack">
          <p className="eyebrow">{source === 'sample' ? 'Sample listings' : 'Latest listings'}</p>
          <h2 className="title">Places in Mumbai</h2>
          {source === 'sample' ? <p className="notice small">These are invented examples. Live listings are not connected yet.</p> : null}
          {error ? <p className="notice small">{error}</p> : listings.length === 0 ? <p className="notice small">No listings to show yet.</p> : null}
          <div className="grid">
            {listings.slice(0, 6).map((l) => <ListingCard key={l.ref} listing={l} sample={source === 'sample'} />)}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="band stack">
            <p className="label">Trust Centre</p>
            <h2 className="subtitle" style={{ color: 'inherit' }}>Know who you are dealing with.</h2>
            <p>Identity checks, background verification and relief, for brokers, owners and tenants.</p>
            <p>Employers and housing societies can register interest too.</p>
            <p className="small" style={{ color: 'inherit' }}>Planned. None of these services is live yet.</p>
            <p><Link href="/trust">See what we are building</Link> · <Link href="/for-employers">For employers</Link></p>
          </div>
        </div>
      </section>
    </>
  )
}
