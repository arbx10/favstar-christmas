import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy' }

// Placeholder: counsel has not reviewed this page. Replace before any public launch.
export default function Page() {
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">Privacy</p>
        <h1 className="title">Privacy</h1>
        <p className="notice small">Draft. This page is a placeholder and has not had legal review.</p>
        <h2 className="subtitle">What we store</h2>
        <p>We store what you type into our forms, and only with your consent.</p>
        <p>We also store the page or listing you sent it from.</p>
        <h2 className="subtitle">Enquiries and sign-ups</h2>
        <p>We use your details to contact you about your request. We do not sell them.</p>
        <p>The same applies when an employer or housing society registers interest.</p>
        <h2 className="subtitle">Listings</h2>
        <p>When you list a property, we store the listing and your contact details.</p>
        <p>Your name appears on the listing. So does your firm, if you are a broker.</p>
        <p>Your phone number and email never appear on the site.</p>
        <p>Our staff use them to check the listing with you before it goes live.</p>
        <p>A listing comes down after 30 days, unless we confirm it again with you.</p>
        <h2 className="subtitle">How long we keep data</h2>
        <p>We are setting retention periods with counsel. This page will list them.</p>
        <h2 className="subtitle">Other points</h2>
        <p>CASA sells no loan, insurance or financial product.</p>
        <p>Listings come from third parties. Check every detail yourself before you pay anyone.</p>
      </div>
    </section>
  )
}
