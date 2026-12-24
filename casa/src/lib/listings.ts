// Server only. Listings come from two places, Fav Star first:
//
//  1. Fav Star listings, posted by owners and brokers with consent and shown
//     only after staff review. Refs look like "fs-12".
//  2. Market posts, an opt-in fallback: PropAI's account-free public listings
//     API at PROPAI_PUBLIC_API_URL. It serves only listings marked for the
//     shared market, never broker names or phone numbers. Refs look like
//     "residential_rent-42".
//
// With neither configured, invented sample cards stand in.
import { apiConfigured, apiFetch } from '@/lib/api'

export type ListingSource = 'favstar' | 'market' | 'sample'
export type PriceBasis = 'total' | 'per_sqft' | 'per_month' | 'per_sqft_month' | 'per_seat_month'
export type Mandate = 'owner_self' | 'exclusive' | 'open'
export type Lister = { role: 'owner' | 'broker'; name: string; firm: string; rera: string; mandate: Mandate }

export type Listing = {
  ref: string
  source: ListingSource
  title: string
  buildingName: string
  locality: string
  bhk: number | null
  areaSqft: number | null
  seats: number | null
  price: number | null
  priceBasis: PriceBasis
  transaction: 'sale' | 'rent' | ''
  asset: 'residential' | 'commercial' | ''
  propertyType: string
  furnishing: string
  description: string
  rentToBuy: boolean
  standardState: string
  lister: Lister | null
  active: boolean
  listedOn: string
}

export type ListingQuery = { q?: string; locality?: string; transaction?: string; bhk?: string; segment?: string; tag?: string }
type FetchOptions = { revalidate?: number }
export type ListingResult = { listings: Listing[]; source: 'live' | 'sample'; error?: string }
export type ListingLookup = { listing: Listing | null; source: 'live' | 'sample'; error?: string }
type Part = { listings: Listing[]; error?: string }

export const PROPERTY_LABELS: Record<string, string> = {
  apartment: 'Apartment',
  independent_house: 'Independent house',
  villa: 'Villa',
  plot: 'Plot',
  office: 'Office',
  shop: 'Shop',
  showroom: 'Showroom',
  warehouse: 'Warehouse',
  coworking: 'Coworking space',
  other: 'Other',
}
export const FURNISHING_LABELS: Record<string, string> = {
  unfurnished: 'Unfurnished',
  semi_furnished: 'Semi furnished',
  furnished: 'Furnished',
  bare_shell: 'Bare shell',
  warm_shell: 'Warm shell',
  plug_and_play: 'Plug and play',
}
// Space states set by staff after a visit. They describe the space only,
// never a check of any person, so they never use the star.
export const STANDARD_LABELS: Record<string, string> = {
  surveyed: 'Surveyed',
  near_ready: 'Near standard',
  standard_ready: 'Standard ready',
}
export const MANDATE_LABELS: Record<Mandate, string> = {
  owner_self: 'Listed by the owner',
  exclusive: 'Exclusive mandate, as stated by the broker',
  open: 'Open mandate, as stated by the broker',
}

const CARD_TYPES = ['residential_sale', 'residential_rent', 'commercial_sale', 'commercial_rent'] as const

// Invented buildings and prices, shown only when no API is configured.
const sample = (
  ref: string, title: string, locality: string, bhk: number | null, areaSqft: number, price: number,
  transaction: 'sale' | 'rent', asset: 'residential' | 'commercial', propertyType: string, furnishing: string,
  rentToBuy = false,
): Listing => ({
  ref, source: 'sample', title, buildingName: '', locality, bhk, areaSqft, seats: null, price,
  priceBasis: transaction === 'rent' ? 'per_month' : 'total', transaction, asset, propertyType, furnishing,
  description: '', rentToBuy, standardState: '', lister: null, active: true, listedOn: '',
})
const SAMPLE: Listing[] = [
  sample('sample-1', 'Sample Residency Alpha', 'Bandra West', 3, 1200, 45000000, 'sale', 'residential', 'Apartment', 'Furnished'),
  sample('sample-2', 'Sample Heights Beta', 'Khar West', 2, 850, 95000, 'rent', 'residential', 'Apartment', 'Semi furnished', true),
  sample('sample-3', 'Sample Towers Gamma', 'Powai', 2, 780, 21000000, 'sale', 'residential', 'Apartment', 'Unfurnished'),
  sample('sample-4', 'Sample Business Park Delta', 'Bandra Kurla Complex', null, 700, 210000, 'rent', 'commercial', 'Office', 'Furnished'),
  sample('sample-5', 'Sample Square Epsilon', 'Andheri East', null, 1500, 48000000, 'sale', 'commercial', 'Office', 'Bare shell'),
  sample('sample-6', 'Sample Gardens Zeta', 'Chembur', 1, 520, 42000, 'rent', 'residential', 'Apartment', 'Unfurnished', true),
]

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v))
const num = (v: unknown) => (Number(v) > 0 ? Number(v) : null)
const words = (v: unknown) => str(v).replace(/_/g, ' ').trim()
const capital = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : '')

export function bhkLabel(bhk: number | null): string {
  if (bhk === null) return ''
  return bhk === 0 ? '1 RK' : `${bhk} BHK`
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (!iso || Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })
}

function fromFavstar(row: Record<string, unknown>): Listing {
  const rawBhk = row.bhk === null || row.bhk === undefined || row.bhk === '' ? NaN : Number(row.bhk)
  const intent = str(row.intent)
  const segment = str(row.segment)
  const role = str(row.lister_role)
  const mandate = str(row.mandate)
  return {
    ref: `fs-${str(row.id)}`,
    source: 'favstar',
    title: str(row.title) || 'Listing',
    buildingName: str(row.building_name),
    locality: str(row.locality),
    bhk: Number.isFinite(rawBhk) ? rawBhk : null,
    areaSqft: num(row.carpet_area_sqft),
    seats: num(row.seats),
    price: row.price_on_request === true ? null : num(row.price_inr),
    priceBasis: (str(row.price_basis) || 'total') as PriceBasis,
    transaction: intent === 'sale' || intent === 'rent' ? intent : '',
    asset: segment === 'residential' || segment === 'commercial' ? segment : '',
    propertyType: PROPERTY_LABELS[str(row.property_type)] || '',
    furnishing: FURNISHING_LABELS[str(row.furnishing)] || '',
    description: str(row.description),
    rentToBuy: row.rent_to_buy === true,
    standardState: str(row.standard_state),
    lister:
      role === 'owner' || role === 'broker'
        ? {
            role,
            name: str(row.lister_name),
            firm: str(row.lister_firm),
            rera: str(row.lister_rera),
            mandate: (mandate in MANDATE_LABELS ? mandate : role === 'owner' ? 'owner_self' : 'open') as Mandate,
          }
        : null,
    active: true,
    listedOn: str(row.reconfirmed_at || row.published_at),
  }
}

function fromMarket(row: Record<string, unknown>): Listing {
  const card = str(row.card_type)
  const txn = str(row.transaction_type || card.split('_')[1]).toLowerCase()
  const asset = str(row.asset_type || card.split('_')[0]).toLowerCase()
  const unit = str(row.price_unit).toLowerCase()
  const perSqft = unit === 'psf' || unit === 'per_sqft'
  const tags = Array.isArray(row.deal_tags) ? row.deal_tags.map(String) : []
  return {
    ref: `${card}-${str(row.id)}`,
    source: 'market',
    title: str(row.title || row.building_name || row.location_label) || 'Listing',
    buildingName: str(row.building_name),
    locality: str(row.location_label || row.micro_market),
    bhk: num(row.bhk),
    areaSqft: num(row.area_sqft),
    seats: null,
    price: num(row.price),
    priceBasis: txn === 'rent' ? (perSqft ? 'per_sqft_month' : 'per_month') : perSqft ? 'per_sqft' : 'total',
    transaction: txn === 'sale' || txn === 'rent' ? txn : '',
    asset: asset === 'residential' || asset === 'commercial' ? asset : '',
    propertyType: capital(words(row.property_type)),
    furnishing: capital(words(row.furnishing)),
    description: '',
    rentToBuy: tags.includes('rent_to_buy'),
    standardState: '',
    // broker_name and public_url are deliberately dropped: enquiries go
    // through the Fav Star form, and public_url points at another site.
    lister: null,
    active: row.active !== false,
    listedOn: '',
  }
}

// "residential_sale-42" -> { cardType, id }. Anything else is not a market ref.
export function parseRef(ref: string): { cardType: string; id: string } | null {
  const m = /^([a-z]+_[a-z]+)-(\d{1,18})$/.exec(ref)
  if (!m || !(CARD_TYPES as readonly string[]).includes(m[1])) return null
  return { cardType: m[1], id: m[2] }
}

function filterSample(query: ListingQuery): Listing[] {
  const terms = `${query.q || ''} ${query.locality || ''}`.toLowerCase().split(/[\s,]+/).filter(Boolean)
  return SAMPLE.filter((l) => {
    const hay = `${l.title} ${l.locality} ${l.propertyType} ${l.bhk ? `${l.bhk} bhk ${l.bhk}bhk` : ''}`.toLowerCase()
    if (query.segment && l.asset !== query.segment) return false
    if (query.transaction && l.transaction !== query.transaction) return false
    if (query.bhk && String(l.bhk) !== query.bhk) return false
    if (query.tag === 'rent_to_buy' && !l.rentToBuy) return false
    return terms.every((w) => hay.includes(w))
  })
}

const cacheOpts = (options: FetchOptions) =>
  options.revalidate ? { next: { revalidate: options.revalidate } } : { cache: 'no-store' as const }
// The API takes 0 to 20 in half steps. 0 is a studio or 1 RK.
const validBhk = (v?: string) => (v && /^\d{1,2}(\.5)?$/.test(v) && Number(v) <= 20 ? v : '')

async function searchFavstar(query: ListingQuery, limit: number, options: FetchOptions): Promise<Part> {
  const params = new URLSearchParams({ limit: String(Math.min(limit, 50)) })
  const q = (query.q || '').trim().slice(0, 80)
  if (q) params.set('q', q)
  const locality = (query.locality || '').trim().slice(0, 80)
  if (locality) params.set('locality', locality)
  if (query.transaction === 'sale' || query.transaction === 'rent') params.set('intent', query.transaction)
  if (query.segment === 'residential' || query.segment === 'commercial') params.set('segment', query.segment)
  if (validBhk(query.bhk)) params.set('bhk', validBhk(query.bhk))
  if (query.tag === 'rent_to_buy') params.set('rent_to_buy', 'true')
  try {
    const res = await apiFetch(`/api/favstar/listings/search?${params}`, {
      ...cacheOpts(options),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return { listings: [], error: `Search is unavailable right now (${res.status}).` }
    const body = (await res.json()) as { results?: Record<string, unknown>[] }
    return { listings: (body.results || []).map(fromFavstar) }
  } catch {
    return { listings: [], error: 'Search is unavailable right now.' }
  }
}

async function searchMarket(base: string, query: ListingQuery, limit: number, options: FetchOptions): Promise<Part> {
  const params = new URLSearchParams({ limit: String(Math.min(limit, 50)) })
  const q = (query.q || '').trim().slice(0, 120)
  if (q) params.set('q', q)
  if (query.locality) params.set('locality', query.locality.trim().slice(0, 80))
  if (query.transaction === 'sale' || query.transaction === 'rent') params.set('transaction_type', query.transaction)
  if (query.bhk && /^\d{1,2}$/.test(query.bhk) && Number(query.bhk) > 0) params.set('bhk', query.bhk)
  if (query.segment === 'residential' || query.segment === 'commercial') params.set('asset_type', query.segment)
  if (query.tag === 'rent_to_buy') params.set('deal_tag', 'rent_to_buy')
  try {
    const res = await fetch(`${base.replace(/\/+$/, '')}/api/public/v1/listings/search?${params}`, {
      ...cacheOpts(options),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return { listings: [], error: `Market posts are unavailable right now (${res.status}).` }
    const body = (await res.json()) as { results?: Record<string, unknown>[] }
    return { listings: (body.results || []).map(fromMarket) }
  } catch {
    return { listings: [], error: 'Market posts are unavailable right now.' }
  }
}

export async function searchListings(query: ListingQuery, limit = 24, options: FetchOptions = {}): Promise<ListingResult> {
  const market = process.env.PROPAI_PUBLIC_API_URL
  const own = apiConfigured()
  if (!own && !market) return { listings: filterSample(query).slice(0, limit), source: 'sample' }
  const [first, second] = await Promise.all([
    own ? searchFavstar(query, limit, options) : Promise.resolve<Part>({ listings: [] }),
    market ? searchMarket(market, query, limit, options) : Promise.resolve<Part>({ listings: [] }),
  ])
  // Fav Star listings always come before market posts.
  return {
    listings: [...first.listings, ...second.listings].slice(0, limit),
    source: 'live',
    error: first.error || second.error,
  }
}

async function getFavstar(id: string, options: FetchOptions): Promise<ListingLookup> {
  try {
    const res = await apiFetch(`/api/favstar/listings/${id}`, { ...cacheOpts(options), signal: AbortSignal.timeout(8000) })
    if (res.status === 404 || res.status === 422) return { listing: null, source: 'live' }
    if (!res.ok) return { listing: null, source: 'live', error: `This listing is unavailable right now (${res.status}).` }
    return { listing: fromFavstar((await res.json()) as Record<string, unknown>), source: 'live' }
  } catch {
    return { listing: null, source: 'live', error: 'This listing is unavailable right now.' }
  }
}

async function getMarket(base: string, cardType: string, id: string, options: FetchOptions): Promise<ListingLookup> {
  try {
    const params = new URLSearchParams({ card_type: cardType })
    const res = await fetch(`${base.replace(/\/+$/, '')}/api/public/v1/listings/${id}?${params}`, {
      ...cacheOpts(options),
      signal: AbortSignal.timeout(8000),
    })
    if (res.status === 404 || res.status === 422) return { listing: null, source: 'live' }
    if (!res.ok) return { listing: null, source: 'live', error: `This listing is unavailable right now (${res.status}).` }
    const body = (await res.json()) as { results?: Record<string, unknown>[] }
    const row = (body.results || []).find((r) => String(r.card_type) === cardType)
    return { listing: row ? fromMarket(row) : null, source: 'live' }
  } catch {
    return { listing: null, source: 'live', error: 'This listing is unavailable right now.' }
  }
}

export async function getListing(ref: string, options: FetchOptions = {}): Promise<ListingLookup> {
  const market = process.env.PROPAI_PUBLIC_API_URL
  const own = apiConfigured()
  if (!own && !market) return { listing: SAMPLE.find((l) => l.ref === ref) || null, source: 'sample' }
  const fs = /^fs-(\d{1,18})$/.exec(ref)
  if (fs) return own ? getFavstar(fs[1], options) : { listing: null, source: 'live' }
  const card = parseRef(ref)
  if (card && market) return getMarket(market, card.cardType, card.id, options)
  return { listing: null, source: 'live' }
}

// Mumbai localities for the listing form's suggestions. Empty when the API
// is not configured: the form then takes free text, which the API resolves.
export async function getLocalities(): Promise<string[]> {
  if (!apiConfigured()) return []
  try {
    const res = await apiFetch('/api/favstar/localities', { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) })
    if (!res.ok) return []
    const body = (await res.json()) as { localities?: unknown[] }
    return (body.localities || []).map(String).slice(0, 500)
  } catch {
    return []
  }
}

export function formatInr(value: number | null): string {
  if (!value) return ''
  // 99.995 lakh would round to "100 lakh", so switch to crore at the rounding edge.
  if (value >= 99.995e5) return `INR ${(value / 1e7).toFixed(2).replace(/\.?0+$/, '')} Cr`
  if (value >= 1e5) return `INR ${(value / 1e5).toFixed(2).replace(/\.?0+$/, '')} lakh`
  return `INR ${value.toLocaleString('en-IN')}`
}

export function priceLine(l: Listing): string {
  if (!l.price) return 'Price on request'
  const amount = formatInr(l.price)
  switch (l.priceBasis) {
    case 'per_sqft':
      return `${amount} per sq ft`
    case 'per_month':
      return `${amount} a month`
    case 'per_sqft_month':
      return `${amount} per sq ft a month`
    case 'per_seat_month':
      return `${amount} per seat a month`
    default:
      return amount
  }
}
