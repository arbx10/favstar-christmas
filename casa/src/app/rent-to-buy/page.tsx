import type { Metadata } from 'next'
import { InterestForm } from '@/components/InterestForm'
import { ListingCard } from '@/components/ListingCard'
import { searchListings } from '@/lib/listings'

export const metadata: Metadata = { title: 'Rent to buy' }
// Render per request so a build without FAVSTAR_API_URL never freezes sample cards
// into the page. The API call itself is still cached for a minute.
export const dynamic = 'force-dynamic'

const POINTS = [
  ['Move in first', 'Start as a tenant in the home you want to own.'],
  ['Fix the price', 'Owner and tenant agree a purchase price up front.'],
  ['Buy when ready', 'Buy within the agreed window, or walk away.'],
]

export default async function RentToBuy() {
  const { listings, source, error } = await searchListings({ tag: 'rent_to_buy' }, 6, { revalidate: 60 })
  return (
    <section className="section">
      <div className="wrap stack">
        <p className="eyebrow">Rent to buy</p>
        <h1 className="title">Rent now, own later.</h1>
        <p className="column">A path to ownership for people who cannot pay a full deposit today.</p>
        <div className="grid">
          {POINTS.map(([title, text]) => (
            <div key={title} className="card ruled stack">
              <h2 className="subtitle">{title}</h2>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="notice small">
          Rent to buy is not on offer yet. The terms above are a plan, not a contract. We sell no loan or financial product.
        </p>
        <h2 className="subtitle">Owners open to rent to buy</h2>
        {error ? <p className="notice" role="alert">{error}</p> : null}
        {!error && listings.length === 0 ? (
          <p className="small">No listing is marked rent to buy yet. Register below and we will tell you when one is.</p>
        ) : null}
        {listings.length ? (
          <>
            <p className="small">These owners say they are open to it. Nothing is agreed until both sides sign.</p>
            <div className="grid">
              {listings.map((l) => <ListingCard key={l.ref} listing={l} sample={source === 'sample'} />)}
            </div>
          </>
        ) : null}
        <div className="card column stack">
          <h2 className="subtitle">Tell us you are interested</h2>
          <InterestForm service="rent_to_buy" cta="Register interest" />
        </div>
      </div>
    </section>
  )
}
