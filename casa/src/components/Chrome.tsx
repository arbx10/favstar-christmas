import Link from 'next/link'
import { StarMark } from '@/components/Star'

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand">
          <StarMark />
          CASA
        </Link>
        <nav className="nav" aria-label="Main">
          <Link href="/search?transaction=sale">Buy</Link>
          <Link href="/rent-to-buy">Rent to buy</Link>
          <Link href="/commercial">Commercial</Link>
          <Link href="/list">List a property</Link>
          <Link href="/trust">Trust Centre</Link>
          <Link href="/join">Join</Link>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap cols">
        <div>
          <strong>CASA</strong>
          <br />
          Homes and offices in Mumbai.
          <br />
          www.favstar.casa
        </div>
        <div>
          <Link href="/about">About</Link> · <Link href="/list">List a property</Link> ·{' '}
          <Link href="/trust">Trust Centre</Link> · <Link href="/for-employers">For employers</Link> ·{' '}
          <Link href="/privacy-policy">Privacy</Link> · <Link href="/terms-of-service">Terms</Link>
        </div>
      </div>
    </footer>
  )
}

export function SearchForm({ segment, transaction, q }: { segment?: string; transaction?: string; q?: string }) {
  return (
    <form action="/search" method="get" className="fields">
      <div className="row">
        <label>
          Where or what
          <input name="q" defaultValue={q} placeholder="Bandra West, 2 BHK" />
        </label>
        <label>
          I want to
          <select name="transaction" defaultValue={transaction || ''}>
            <option value="">Buy or rent</option>
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
        </label>
        <label>
          Type
          <select name="segment" defaultValue={segment || ''}>
            <option value="">Homes and offices</option>
            <option value="residential">Homes</option>
            <option value="commercial">Offices and shops</option>
          </select>
        </label>
      </div>
      <div>
        <button className="btn" type="submit">
          Search Mumbai
        </button>
      </div>
    </form>
  )
}
