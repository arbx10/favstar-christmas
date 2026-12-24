// The Fav Star star. Gold means "checked by Fav Star" and nothing else, so the
// logo is navy, and gold appears only where a real check stands behind it.
const STAR = 'M12 1.5 L14.6 8.4 L22 8.8 L16.2 13.4 L18.2 20.5 L12 16.4 L5.8 20.5 L7.8 13.4 L2 8.8 L9.4 8.4 Z'

export function StarMark() {
  return (
    <svg className="star-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={STAR} fill="currentColor" />
    </svg>
  )
}

export type CheckState = 'none' | 'checked' | 'expired'

// Three states only. We never show "failed": a missing check reads "Not checked".
export function CheckStar({
  state = 'none',
  label,
  dates,
}: {
  state?: CheckState
  label?: string
  dates?: string // for a real check: "Checked 21 Dec 2026, valid to 21 Dec 2027"
}) {
  if (state === 'checked') {
    return (
      <span className="check-chip">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d={STAR} className="gold" />
        </svg>
        <span>{label || 'Fav Star Checked'}</span>
        {dates ? <span className="check-dates">{dates}</span> : null}
      </span>
    )
  }
  return (
    <span className="check-state">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <span>{label || (state === 'expired' ? 'Check expired' : 'Not checked')}</span>
    </span>
  )
}
