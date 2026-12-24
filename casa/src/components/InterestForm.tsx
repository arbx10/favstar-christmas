'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

export type RoleOption = readonly [value: string, label: string]

export const DEFAULT_ROLES: readonly RoleOption[] = [
  ['buyer', 'Buyer'],
  ['tenant', 'Tenant'],
  ['owner', 'Owner'],
  ['broker', 'Broker'],
  ['business', 'Business looking for space'],
]

export function InterestForm({
  service = 'join',
  segment = 'residential',
  listingRef = '',
  cta = 'Send',
  roles = DEFAULT_ROLES,
  defaultRole,
  showSegment = true,
  notePlaceholder,
}: {
  service?: string
  segment?: string
  listingRef?: string
  cta?: string
  roles?: readonly RoleOption[]
  defaultRole?: string
  showSegment?: boolean
  notePlaceholder?: string
}) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [error, setError] = useState('')
  const doneRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (state === 'done') doneRef.current?.focus()
  }, [state])

  const firstRole = defaultRole || (roles.some(([v]) => v === 'tenant') ? 'tenant' : roles[0]?.[0])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'busy') return
    const data = new FormData(event.currentTarget)
    setState('busy')
    setError('')
    try {
      const res = await fetch('/api/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service,
          listing_ref: listingRef,
          role: data.get('role'),
          segment: data.get('segment'),
          name: data.get('name'),
          phone: String(data.get('phone') || '').trim() || undefined,
          website: data.get('leave_empty') || undefined,
          email: data.get('email') || undefined,
          locality: data.get('locality'),
          note: data.get('note'),
          consent: data.get('consent') === 'on',
        }),
      })
      if (res.ok) return setState('done')
      const body = await res.json().catch(() => ({}))
      setError(typeof body.detail === 'string' ? body.detail : 'Could not save. Please try again.')
    } catch {
      setError('Could not save. Please try again.')
    }
    setState('idle')
  }

  if (state === 'done') {
    return (
      <p className="notice" role="status" tabIndex={-1} ref={doneRef}>
        Thank you. We have your details and will contact you.
      </p>
    )
  }

  return (
    <form className="fields" onSubmit={submit}>
      <div className="row">
        <label>
          I am a
          <select name="role" required defaultValue={firstRole}>
            {roles.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {showSegment ? (
          <label>
            Looking at
            <select name="segment" defaultValue={segment}>
              <option value="residential">Homes</option>
              <option value="commercial">Offices and shops</option>
            </select>
          </label>
        ) : (
          <input type="hidden" name="segment" value={segment} />
        )}
      </div>
      <label>
        Name
        <input name="name" required minLength={2} maxLength={120} autoComplete="name" />
      </label>
      <div className="row">
        <label>
          Mobile
          <input name="phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10 digit mobile" />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" />
        </label>
      </div>
      <label>
        Locality in Mumbai
        <input name="locality" maxLength={120} placeholder="Bandra West" />
      </label>
      <label>
        Anything we should know
        <textarea name="note" rows={3} maxLength={1000} placeholder={notePlaceholder} />
      </label>
      {/* Honeypot: hidden from people and screen readers; bots fill it.
          Not named after a contact detail, so autofill leaves it alone. */}
      <div className="hp" aria-hidden="true">
        <label>
          Leave this empty
          <input name="leave_empty" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="check">
        <input name="consent" type="checkbox" required />
        <span>
          I agree that CASA may store these details and contact me about this request. See{' '}
          <Link href="/privacy-policy">Privacy</Link>.
        </span>
      </label>
      {error ? <p className="notice error" role="alert">{error}</p> : null}
      <div>
        <button className="btn" type="submit" aria-disabled={state === 'busy'}>
          {state === 'busy' ? 'Sending' : cta}
        </button>
      </div>
    </form>
  )
}
