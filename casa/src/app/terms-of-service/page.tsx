import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms' }

// Placeholder: counsel has not reviewed this page. Replace before any public launch.
export default function Page() {
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">Terms</p>
        <h1 className="title">Terms</h1>
        <p className="notice small">Draft. This page is a placeholder and has not had legal review.</p>
        <p>Terms are not published yet.</p>
        <p>CASA sells no loan, insurance or financial product.</p>
        <p>Listings come from third parties. Check every detail yourself before you pay anyone.</p>
      </div>
    </section>
  )
}
