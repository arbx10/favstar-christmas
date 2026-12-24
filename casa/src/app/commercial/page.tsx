import type { Metadata } from 'next'
import Link from 'next/link'
import { InterestForm } from '@/components/InterestForm'

export const metadata: Metadata = { title: 'Offices and shops' }

const STEPS = [
  ['1', 'Owners list', 'Owners list empty offices with us. No guarantee, no fee to list.'],
  ['2', 'You order', 'A business picks a space and places an order.'],
  ['3', 'We standardise', 'The office is fitted out only after the order.'],
  ['4', 'You move in', 'Furnished, connected and ready to work.'],
]

export default function Commercial() {
  return (
    <section className="section">
      <div className="wrap stack">
        <p className="eyebrow">Commercial</p>
        <h1 className="title">Ready offices, flexible terms.</h1>
        <p className="column">This is the OneLease idea from 2016, brought back. Standard offices, for sale or lease.</p>
        <p><Link className="btn" href="/search?segment=commercial">Search offices</Link></p>
        <h2 className="subtitle" style={{ marginTop: 40 }}>How it will work</h2>
        <div className="grid">
          {STEPS.map(([n, title, text]) => (
            <div key={n} className="card stack">
              <div className="stat"><b>{n}</b></div>
              <h3 className="subtitle">{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <p className="notice small">Fit-out and handover are planned, not live. Today you can search and register interest.</p>
        <div className="card column stack">
          <h2 className="subtitle">Own an office, or need one?</h2>
          <InterestForm segment="commercial" cta="Register interest" />
        </div>
      </div>
    </section>
  )
}
