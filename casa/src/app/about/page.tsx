import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'About' }

export default function About() {
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">About</p>
        <h1 className="title">Why we are building this.</h1>
        <p>Finding a home or an office in India still runs on trust between strangers.</p>
        <p>
          In 2016 we started OneLease, incubated at BCGSV. It leased standard offices and checked that tenants could pay,
          on day 1 and on day 101.
        </p>
        <p>CASA carries that idea to homes and offices, for sale, lease and rent to buy.</p>
        <p>Search is built on PropAI, an open source engine for broker listings in Mumbai.</p>
        <p>We start in Mumbai. The Trust Centre services are planned and not yet live.</p>
      </div>
    </section>
  )
}
