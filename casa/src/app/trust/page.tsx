import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckStar } from '@/components/Star'
import { PARTNER_NOTE, TRUST_SERVICES } from '@/lib/trust'

export const metadata: Metadata = { title: 'Trust Centre' }

export default function Trust() {
  return (
    <section className="section">
      <div className="wrap stack">
        <p className="eyebrow">Trust Centre</p>
        <h1 className="title">Know who you are dealing with.</h1>
        <p className="column">Identity, verification and relief for brokers, owners, tenants and buyers.</p>
        <p className="notice small">{PARTNER_NOTE}</p>
        {/* The legend holds the only gold on this page: gold means a real check. */}
        <div className="card stack column">
          <h2 className="subtitle">Fav Star Checked</h2>
          <p>The star marks a check by Fav Star, and nothing else.</p>
          <p>It is never a rating, a save or a paid boost.</p>
          <dl className="badge-states">
            <div>
              <dt><CheckStar /></dt>
              <dd>The default. We have not checked this person or place.</dd>
            </div>
            <div>
              <dt><CheckStar state="checked" /></dt>
              <dd>We checked it. The badge shows when, and when the check expires.</dd>
            </div>
            <div>
              <dt><CheckStar state="expired" /></dt>
              <dd>The check has run out or was withdrawn.</dd>
            </div>
          </dl>
          <p className="small">No check is live yet. Today every lister shows Not checked.</p>
        </div>
        <div className="grid">
          {TRUST_SERVICES.map((s) => (
            <div key={s.slug} className="card ruled stack">
              <p><span className="chip plain">{s.group}</span></p>
              <h2 className="subtitle">{s.name}</h2>
              <p>{s.summary}</p>
              <p className="small">For: {s.forWhom}</p>
              <p><Link className="more" href={`/trust/${s.slug}`}>Register interest</Link></p>
            </div>
          ))}
        </div>
        <p>
          <Link className="more" href="/for-employers">Checks for employers and housing societies</Link>
        </p>
      </div>
    </section>
  )
}
