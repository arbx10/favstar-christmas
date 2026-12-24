import type { Metadata } from 'next'
import { SearchForm } from '@/components/Chrome'
import { ListingCard } from '@/components/ListingCard'
import { searchListings } from '@/lib/listings'

export const metadata: Metadata = { title: 'Search' }
export const dynamic = 'force-dynamic'

type Params = Promise<Record<string, string | string[] | undefined>>
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || ''

export default async function SearchPage({ searchParams }: { searchParams: Params }) {
  const sp = await searchParams
  const query = { q: one(sp.q).slice(0, 120), transaction: one(sp.transaction), segment: one(sp.segment), bhk: one(sp.bhk) }
  const { listings, source, error } = await searchListings(query)
  return (
    <section className="section">
      <div className="wrap stack">
        <p className="eyebrow">Search</p>
        <h1 className="title">Homes and offices in Mumbai</h1>
        <div className="card"><SearchForm {...query} /></div>
        {source === 'sample' ? <p className="notice small">These are invented examples. Live listings are not connected yet.</p> : null}
        {error ? <p className="notice error" role="alert">{error}</p> : null}
        {!error && listings.length === 0 ? <p className="notice">Nothing matched. Try a wider search.</p> : null}
        {listings.length ? <h2 className="subtitle">Results</h2> : null}
        <div className="grid">
          {listings.map((l) => <ListingCard key={l.ref} listing={l} sample={source === 'sample'} />)}
        </div>
        {source === 'live' && listings.length ? <p className="small">Showing recent matches, not every listing.</p> : null}
      </div>
    </section>
  )
}
