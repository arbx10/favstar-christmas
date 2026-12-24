'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'

// Changing the consent words below needs a new version here and in
// CONSENT_VERSIONS in services/favstar_listing.py, so old consents stay traceable.
const CONSENT_VERSION = 'listing-2026-12-24-casa'

type Segment = 'residential' | 'commercial'
type Intent = 'sale' | 'rent'
type Option = readonly [value: string, label: string]

const PROPERTY_TYPES: Record<Segment, readonly Option[]> = {
  residential: [
    ['apartment', 'Apartment'],
    ['independent_house', 'Independent house'],
    ['villa', 'Villa'],
    ['plot', 'Plot'],
    ['other', 'Other'],
  ],
  commercial: [
    ['office', 'Office'],
    ['shop', 'Shop'],
    ['showroom', 'Showroom'],
    ['warehouse', 'Warehouse'],
    ['coworking', 'Coworking space'],
    ['plot', 'Plot'],
    ['other', 'Other'],
  ],
}
const HOME_TYPES = ['apartment', 'independent_house', 'villa']
const HOME_FURNISHING: readonly Option[] = [
  ['unfurnished', 'Unfurnished'],
  ['semi_furnished', 'Semi furnished'],
  ['furnished', 'Furnished'],
]
const FURNISHING: Record<Segment, readonly Option[]> = {
  residential: HOME_FURNISHING,
  commercial: [...HOME_FURNISHING, ['bare_shell', 'Bare shell'], ['warm_shell', 'Warm shell'], ['plug_and_play', 'Plug and play']],
}
const BASES: Record<Intent, readonly Option[]> = {
  sale: [
    ['total', 'Total price'],
    ['per_sqft', 'Per sq ft'],
  ],
  rent: [
    ['per_month', 'Per month'],
    ['per_sqft_month', 'Per sq ft a month'],
    ['per_seat_month', 'Per seat a month'],
  ],
}
const UNITS: readonly Option[] = [
  ['inr', 'Rupees'],
  ['thousand', 'Thousand'],
  ['lakh', 'Lakh'],
  ['crore', 'Crore'],
]
const BHK: readonly Option[] = [
  ['0', '1 RK or studio'],
  ...['1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5', '6', '7', '8', '9', '10'].map((v): Option => [v, `${v} BHK`]),
]

// Scrolling over a focused number field would change the number. Let go of it instead.
const keepNumber = (e: React.WheelEvent<HTMLInputElement>) => e.currentTarget.blur()

const sentence = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).replace(/\.?$/, '.') : s)

function Choices({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: string
  options: readonly Option[]
  onChange: (v: string) => void
}) {
  return (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map(([v, label]) => (
        <label key={v}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
          {label}
        </label>
      ))}
    </fieldset>
  )
}

export function ListingForm({ localities }: { localities: string[] }) {
  const [segment, setSegment] = useState<Segment>('residential')
  const [intent, setIntent] = useState<Intent>('sale')
  const [propertyType, setPropertyType] = useState('apartment')
  const [basis, setBasis] = useState('total')
  const [unit, setUnit] = useState('lakh')
  const [furnishing, setFurnishing] = useState('')
  const [onRequest, setOnRequest] = useState(false)
  const [role, setRole] = useState<'owner' | 'broker'>('owner')
  const [mandate, setMandate] = useState('exclusive')
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLParagraphElement>(null)
  const id = useId()

  useEffect(() => {
    if (state === 'done') doneRef.current?.focus()
  }, [state])
  useEffect(() => {
    if (error) errorRef.current?.focus()
  }, [error])

  function pickSegment(next: string) {
    const s = next as Segment
    setSegment(s)
    setPropertyType(PROPERTY_TYPES[s][0][0])
    setFurnishing('')
    if (s === 'residential' && basis === 'per_seat_month') setBasis('per_month')
  }
  function pickIntent(next: string) {
    const i = next as Intent
    setIntent(i)
    setBasis(BASES[i][0][0])
    setUnit(i === 'sale' ? 'lakh' : 'inr')
  }

  // On a slow phone people choose before this script is ready. Keep those choices.
  useEffect(() => {
    if (!formRef.current) return
    const data = new FormData(formRef.current)
    const early = (key: string, first: string, set: (v: string) => void) => {
      const value = data.get(key)
      if (typeof value === 'string' && value !== first) set(value)
    }
    early('segment', 'residential', pickSegment)
    early('intent', 'sale', pickIntent)
    if (data.get('segment') === 'residential') early('property_type', 'apartment', setPropertyType)
    if (data.get('intent') === 'sale') early('price_basis', 'total', setBasis)
    // An amount already typed was typed against the unit on screen, even the first one.
    early('price_unit', data.get('price') ? '' : 'lakh', setUnit)
    early('furnishing', '', setFurnishing)
    early('lister_role', 'owner', (v) => setRole(v as 'owner' | 'broker'))
    if (data.get('price_on_request') === 'on') setOnRequest(true)
    // Once, when the page becomes interactive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'busy') return
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) || '').trim()
    const optional = (key: string) => text(key) || undefined
    const phone = text('lister_phone')
    const email = text('lister_email')
    setError('')
    if (!phone && !email) {
      setError('Give a mobile number or an email address, so our staff can reach you.')
      return
    }
    const broker = role === 'broker'
    const payload = {
      segment,
      intent,
      property_type: propertyType,
      locality: text('locality'),
      building_name: optional('building_name'),
      bhk: segment === 'residential' ? optional('bhk') : undefined,
      carpet_area_sqft: optional('carpet_area_sqft'),
      seats: segment === 'commercial' ? optional('seats') : undefined,
      furnishing: optional('furnishing'),
      title: optional('title'),
      description: optional('description'),
      price_basis: basis,
      price_on_request: onRequest,
      price: onRequest ? undefined : optional('price'),
      price_unit: onRequest ? undefined : unit,
      rent_to_buy: data.get('rent_to_buy') === 'on',
      lister_role: role,
      lister_name: text('lister_name'),
      lister_firm: broker ? optional('lister_firm') : undefined,
      lister_rera: broker ? optional('lister_rera') : undefined,
      mandate: broker ? mandate : undefined,
      lister_phone: phone || undefined,
      lister_email: email || undefined,
      website: optional('leave_empty'),
      consent: data.get('consent') === 'on',
      consent_text_version: CONSENT_VERSION,
    }
    setState('busy')
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok) {
        setReference(typeof body.ref === 'string' ? body.ref : '')
        setState('done')
        return
      }
      setError(typeof body.detail === 'string' ? sentence(body.detail) : 'Could not send. Please try again.')
    } catch {
      setError('Could not send. Please try again.')
    }
    setState('idle')
  }

  if (state === 'done') {
    return (
      <div className="notice stack" role="status" tabIndex={-1} ref={doneRef}>
        <p>
          <strong>Thank you.</strong>{' '}
          {reference ? `Your listing ${reference} is waiting for review.` : 'Your listing is waiting for review.'}
        </p>
        <p>Our staff will contact you before it goes live.</p>
        <p>
          <Link href="/search">Back to search</Link>
        </p>
      </div>
    )
  }

  const homeType = HOME_TYPES.includes(propertyType)
  const bases = BASES[intent].filter(([v]) => segment === 'commercial' || v !== 'per_seat_month')
  const hint = (name: string) => `${id}-${name}`
  return (
    <form className="fields" onSubmit={submit} ref={formRef}>
      <fieldset>
        <legend>The place</legend>
        <div className="row">
          <Choices
            legend="Kind of space"
            name="segment"
            value={segment}
            onChange={pickSegment}
            options={[
              ['residential', 'Home'],
              ['commercial', 'Office or shop'],
            ]}
          />
          <Choices
            legend="Deal"
            name="intent"
            value={intent}
            onChange={pickIntent}
            options={[
              ['sale', 'For sale'],
              ['rent', 'For rent'],
            ]}
          />
        </div>
        <div className="row">
          <label>
            Type
            <select name="property_type" value={propertyType} onChange={(e) => setPropertyType(e.target.value)}>
              {PROPERTY_TYPES[segment].map(([v, label]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </label>
          <label>
            Locality in Mumbai
            <input name="locality" required minLength={2} maxLength={120} list={localities.length ? hint('places') : undefined} autoComplete="off" placeholder="Bandra West" />
          </label>
        </div>
        {localities.length ? (
          <datalist id={hint('places')}>
            {localities.map((place) => (
              <option key={place} value={place} />
            ))}
          </datalist>
        ) : null}
        <label>
          Building or project name
          <input name="building_name" maxLength={120} aria-describedby={hint('building')} />
        </label>
        <p id={hint('building')} className="hint">Optional. Shown on the listing.</p>
        <div className="row">
          {segment === 'residential' ? (
            <label>
              Size
              <select name="bhk" required={homeType} defaultValue="">
                <option value="">{homeType ? 'Choose' : 'Not applicable'}</option>
                {BHK.map(([v, label]) => (
                  <option key={v} value={v}>{label}</option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Seats
              <input name="seats" type="number" onWheel={keepNumber} inputMode="numeric" min={1} max={5000} step={1} />
            </label>
          )}
          <label>
            Carpet area, sq ft
            <input name="carpet_area_sqft" type="number" onWheel={keepNumber} inputMode="numeric" min={50} max={1000000} step={1} />
          </label>
          <label>
            Furnishing
            <select name="furnishing" defaultValue={furnishing} key={segment}>
              <option value="">Not stated</option>
              {FURNISHING[segment].map(([v, label]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Title
          <input name="title" maxLength={120} aria-describedby={hint('title')} />
        </label>
        <p id={hint('title')} className="hint">Optional. Left blank, we write one, such as 2 BHK apartment in Bandra West.</p>
        <label>
          Description
          <textarea name="description" rows={5} maxLength={2000} aria-describedby={hint('description')} />
        </label>
        <p id={hint('description')} className="hint">Shown on the listing. Leave out phone numbers and email addresses.</p>
      </fieldset>

      <fieldset>
        <legend>Price</legend>
        <label className="check">
          <input name="price_on_request" type="checkbox" checked={onRequest} onChange={(e) => setOnRequest(e.target.checked)} />
          <span>Price on request</span>
        </label>
        {onRequest ? null : (
          <div className="row">
            <label>
              Amount
              <input name="price" type="number" onWheel={keepNumber} inputMode="decimal" min={0} step="any" required />
            </label>
            <label>
              Unit
              <select name="price_unit" value={unit} onChange={(e) => setUnit(e.target.value)}>
                {UNITS.map(([v, label]) => (
                  <option key={v} value={v}>{label}</option>
                ))}
              </select>
            </label>
            <label>
              Basis
              <select name="price_basis" value={basis} onChange={(e) => setBasis(e.target.value)}>
                {bases.map(([v, label]) => (
                  <option key={v} value={v}>{label}</option>
                ))}
              </select>
            </label>
          </div>
        )}
        <label className="check">
          <input name="rent_to_buy" type="checkbox" aria-describedby={hint('rtb')} />
          <span>Open to rent to buy</span>
        </label>
        <p id={hint('rtb')} className="hint">A tenant could buy the place later. Ticking this agrees nothing.</p>
      </fieldset>

      <fieldset>
        <legend>About you</legend>
        <Choices
          legend="I am"
          name="lister_role"
          value={role}
          onChange={(v) => setRole(v as 'owner' | 'broker')}
          options={[
            ['owner', 'The owner'],
            ['broker', 'A broker'],
          ]}
        />
        <label>
          Your name
          <input name="lister_name" required minLength={2} maxLength={120} autoComplete="name" aria-describedby={hint('name')} />
        </label>
        <p id={hint('name')} className="hint">Shown on the listing.</p>
        {role === 'broker' ? (
          <>
            <Choices
              legend="Your mandate from the owner"
              name="mandate"
              value={mandate}
              onChange={setMandate}
              options={[
                ['exclusive', 'Exclusive'],
                ['open', 'Open'],
              ]}
            />
            <div className="row">
              <label>
                Firm
                <input name="lister_firm" maxLength={120} autoComplete="organization" aria-describedby={hint('broker')} />
              </label>
              <label>
                MahaRERA number
                <input name="lister_rera" maxLength={40} autoComplete="off" aria-describedby={hint('broker')} />
              </label>
            </div>
            <p id={hint('broker')} className="hint">Both are shown on the listing as you state them. We have not checked them.</p>
          </>
        ) : null}
        <div className="row">
          <label>
            Mobile
            <input name="lister_phone" type="tel" inputMode="numeric" autoComplete="tel" placeholder="10 digit mobile" aria-describedby={hint('contact')} />
          </label>
          <label>
            Email
            <input name="lister_email" type="email" autoComplete="email" maxLength={254} aria-describedby={hint('contact')} />
          </label>
        </div>
        <p id={hint('contact')} className="hint">One of the two. Never shown on the site.</p>
      </fieldset>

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
          I own this property, or its owner has asked me to list it. CASA may store these details
          and publish the listing after review. My name, and my firm if I am a broker, appear on the listing.
          My phone and email stay private. Staff use them to check this listing with me. See{' '}
          <Link href="/privacy-policy">Privacy</Link>.
        </span>
      </label>
      {error ? (
        <p className="notice error" role="alert" tabIndex={-1} ref={errorRef}>
          {error}
        </p>
      ) : null}
      <div>
        <button className="btn" type="submit" aria-disabled={state === 'busy'}>
          {state === 'busy' ? 'Sending' : 'Send for review'}
        </button>
      </div>
    </form>
  )
}
