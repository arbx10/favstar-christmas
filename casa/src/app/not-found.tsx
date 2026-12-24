import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap stack column">
        <p className="eyebrow">Not found</p>
        <h1 className="title">We could not find that page</h1>
        <p><Link href="/">Go to the home page</Link></p>
      </div>
    </section>
  )
}
