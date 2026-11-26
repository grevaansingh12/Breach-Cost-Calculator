/** Compact money: $830K, $2.2M, $11.6M. */
export function money(x: number, opts: { digits?: number; sign?: boolean } = {}): string {
  const sign = x < 0 ? '−' : opts.sign && x > 0 ? '+' : ''
  const a = Math.abs(x)
  let body: string
  if (a >= 1e6) {
    const d = opts.digits ?? (a >= 1e7 ? 1 : a >= 1e6 ? 1 : 2)
    body = `$${(a / 1e6).toFixed(d)}M`
  } else if (a >= 1e3) {
    body = `$${Math.round(a / 1e3).toLocaleString('en-US')}K`
  } else {
    body = `$${Math.round(a).toLocaleString('en-US')}`
  }
  return sign + body
}

export function pct(x: number, digits = 0): string {
  if (!Number.isFinite(x)) return '—'
  return `${(x * 100).toFixed(digits)}%`
}

/** "about 1 year in 7" style reading of an annual probability. */
export function oneIn(p: number): string {
  if (p <= 0.001) return 'rarer than 1 year in 1,000'
  if (p >= 0.5) return `${pct(p)} of years`
  const n = Math.round(1 / p)
  return `about 1 year in ${n.toLocaleString('en-US')}`
}

/** Percent for small probabilities: "<0.1%" instead of "0.0%". */
export function pctSmall(p: number): string {
  if (p > 0 && p < 0.001) return '<0.1%'
  return pct(p, 1)
}

/** "about once every 4 years" for a breach rate. */
export function cadence(rate: number): string {
  if (rate <= 0) return 'never'
  if (rate >= 1) return `about ${rate.toFixed(rate >= 10 ? 0 : 1)} a year`
  const yrs = 1 / rate
  return `about once every ${yrs >= 10 ? Math.round(yrs) : yrs.toFixed(yrs < 2 ? 1 : 0)} years`
}

export function rosiText(r: number): string {
  if (!Number.isFinite(r)) return 'free'
  return `${r >= 0 ? '' : '−'}${Math.abs(Math.round(r * 100)).toLocaleString('en-US')}%`
}
