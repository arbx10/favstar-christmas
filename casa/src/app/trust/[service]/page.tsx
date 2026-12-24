import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { InterestForm } from '@/components/InterestForm'
import { PARTNER_NOTE, TRUST_SERVICES, getTrustService } from '@/lib/trust'

type Params = Promise<{ service: string }>

export function generateStaticParams() {
  return TRUST_SERVICES.map((s) => ({ service: s.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const item = getTrustService((await params).service)
  return { title: item ? item.name : 'Trust Centre' }
}

export default async function TrustServicePage({ params }: { params: Params }) {
  const item = getTrustService((await params).service)
  if (!item) notFound()
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow"><Link href="/trust">Trust Centre</Link> · {item.group}</p>
        <h1 className="title">{item.name}</h1>
        <p>{item.summary}</p>
        <ul>
          {item.points.map((p) => <li key={p}>{p}</li>)}
        </ul>
        <p className="small">For: {item.forWhom}</p>
        <p className="notice small">{PARTNER_NOTE}</p>
        <div className="card stack">
          <h2 className="subtitle">Register interest</h2>
          <InterestForm service={item.service} cta="Register interest" />
        </div>
      </div>
    </section>
  )
}
