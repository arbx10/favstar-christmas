import type { Metadata } from 'next'
import Link from 'next/link'
import { InterestForm, type RoleOption } from '@/components/InterestForm'
import { PARTNER_NOTE } from '@/lib/trust'

export const metadata: Metadata = {
  title: 'For employers and housing societies',
  description: 'Identity and background checks for teams and housing societies in Mumbai. Planned with licensed partners.',
}

const ROLES: readonly RoleOption[] = [
  ['employer', 'Employer'],
  ['society', 'Housing society'],
]

export default function ForEmployers() {
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">
          <Link href="/trust">Trust Centre</Link> · For employers
        </p>
        <h1 className="title">Checks for teams and housing societies.</h1>
        <p>Employers want to know who they hire. Societies want to know who moves in.</p>
        <ul>
          <li>Identity checks for new staff, tenants and members, always with their consent.</li>
          <li>Background verification, run by licensed partners.</li>
          <li>One check a person can reuse, so they share their papers once.</li>
        </ul>
        <p className="notice small">{PARTNER_NOTE} We have not set a price.</p>
        <div className="card stack">
          <h2 className="subtitle">Register interest</h2>
          <InterestForm
            service="background_verification"
            roles={ROLES}
            showSegment={false}
            cta="Register interest"
            notePlaceholder="Team size, or number of flats"
          />
        </div>
      </div>
    </section>
  )
}
