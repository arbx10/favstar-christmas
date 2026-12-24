export type TrustService = {
  slug: string
  service: string // value stored by POST /api/favstar/interest
  name: string
  group: 'Identity' | 'Verification' | 'Relief'
  forWhom: string
  summary: string
  points: string[]
}

// v1 records interest only. No check, payout, cover or loan happens on this site.
export const PARTNER_NOTE =
  'This service is not live yet. We will run it through licensed partners. Today we only record your interest.'

export const TRUST_SERVICES: TrustService[] = [
  {
    slug: 'identity-check',
    service: 'identity_check',
    name: 'Identity check',
    group: 'Identity',
    forWhom: 'Brokers, owners, tenants and buyers',
    summary: 'Know who you are dealing with before you meet or pay.',
    points: [
      'One check per person, reused across every deal.',
      'Each party sees a result, never the documents.',
      'Help if someone misuses your name on a listing.',
    ],
  },
  {
    slug: 'background-verification',
    service: 'background_verification',
    name: 'Background verification',
    group: 'Verification',
    forWhom: 'Owners choosing a tenant or buyer; businesses taking an office',
    summary: 'Can they pay on day 1, and on day 101?',
    points: [
      'Tenant and business checks, with consent.',
      'Owner and title checks for buyers.',
      'Broker track record, built from closed deals.',
    ],
  },
  {
    slug: 'dispute-help',
    service: 'dispute_help',
    name: 'Dispute and default help',
    group: 'Relief',
    forWhom: 'Anyone in a deal that has gone wrong',
    summary: 'Missed rent, a held deposit or a broken deal.',
    points: ['A named person to talk to.', 'Mediation before lawyers.', 'A referral to counsel when needed.'],
  },
  {
    slug: 'payment-relief',
    service: 'payment_relief',
    name: 'Rent and EMI relief',
    group: 'Relief',
    forWhom: 'Tenants and rent to buy buyers',
    summary: 'A short bridge when one month goes wrong.',
    points: ['Planned with lending partners.', 'Clear terms, shown before you agree.', 'No offer is open today.'],
  },
  {
    slug: 'fraud-recovery',
    service: 'fraud_recovery',
    name: 'Fraud recovery',
    group: 'Relief',
    forWhom: 'Victims of fake listings or identity misuse',
    summary: 'Lost money to a fake listing? Start here.',
    points: ['Help to file the right reports fast.', 'Evidence kept in one place.', 'We take the listing down where we can.'],
  },
  {
    slug: 'cover',
    service: 'cover',
    name: 'Rent default and damage cover',
    group: 'Relief',
    forWhom: 'Owners',
    summary: 'Cover for unpaid rent and damage.',
    points: ['Planned with a licensed insurer.', 'We do not sell insurance.', 'No cover is on sale today.'],
  },
]

export function getTrustService(slug: string) {
  return TRUST_SERVICES.find((s) => s.slug === slug)
}
