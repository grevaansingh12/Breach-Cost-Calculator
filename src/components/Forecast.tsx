import { useEffect, useState } from 'react'
import type { ModelResult } from '../model/simulate'
import { money, pct } from '../lib/format'
import { useTween } from '../lib/motion'

function Fig({ value, kind, fmt }: { value: number; kind?: 'before' | 'after'; fmt: (v: number) => string }) {
  const v = useTween(value)
  return <strong className={`fig ${kind ? `fig-${kind}` : ''}`}>{fmt(v)}</strong>
}

/** Announces the settled result once, instead of every animation frame. */
function useSettled(text: string, delay = 900): string {
  const [out, setOut] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setOut(text), delay)
    return () => clearTimeout(t)
  }, [text, delay])
  return out
}

export function Forecast({ r, company }: { r: ModelResult; company: string }) {
  const n = r.selected.length
  const has = n > 0
  const pays = r.combinedNet >= 0
  const summary = `Updated: ${pct(r.before.pAny)} chance of a breach, expected loss ${money(r.before.mean)} a year${
    has ? `, ${money(r.after.mean)} with ${n} controls, net ${money(r.combinedNet, { sign: true })}` : ''
  }.`
  const announce = useSettled(summary)
  const rows = [
    { label: 'Chance of any breach', now: r.before.pAny, after: r.after.pAny, f: (v: number) => pct(v) },
    { label: 'Expected yearly loss', now: r.before.mean, after: r.after.mean, f: (v: number) => money(v) },
    { label: '1-in-10 year loss', now: r.before.p90, after: r.after.p90, f: (v: number) => money(v) },
    { label: '1-in-20 year loss', now: r.before.p95, after: r.after.p95, f: (v: number) => money(v) },
    { label: 'Controls cost', now: 0, after: r.selectedCost, f: (v: number) => money(v) },
  ]

  return (
    <section className="forecast" aria-labelledby="forecast-h">
      <h1 id="forecast-h" className="sr-only">
        Breach cost forecast for {company}
      </h1>
      <p className="forecast-lede">
        There is a <Fig value={r.before.pAny} kind="before" fmt={(v) => pct(v)} /> chance {company} has a material
        breach this year. Expected loss is <Fig value={r.before.mean} kind="before" fmt={(v) => money(v)} /> a year,
        but a 1-in-20 year costs <Fig value={r.before.p95} kind="before" fmt={(v) => money(v)} />.{' '}
        {has ? (
          <>
            With {n === 1 ? 'one control' : `${n} controls`} costing <Fig value={r.selectedCost} fmt={(v) => money(v)} /> a
            year, expected loss falls to <Fig value={r.after.mean} kind="after" fmt={(v) => money(v)} />,{' '}
            {pays ? (
              <>
                a net gain of <Fig value={r.combinedNet} fmt={(v) => money(v)} /> a year.
              </>
            ) : (
              <>
                but the controls cost <Fig value={-r.combinedNet} fmt={(v) => money(v)} /> more than the risk they remove.
              </>
            )}
          </>
        ) : (
          <>Turn on controls below to see what they are worth.</>
        )}
      </p>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <table className="strip strip-narrow">
        <caption className="sr-only">Key figures, now and with selected controls</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">
              <span className="key key-before" aria-hidden="true" />
              Now
            </th>
            <th scope="col" data-dim={!has || undefined}>
              <span className="key key-after" aria-hidden="true" />
              With controls
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              <td><Fig value={row.now} fmt={row.f} /></td>
              <td data-dim={!has || undefined}><Fig value={row.after} fmt={row.f} /></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="strip-wrap">
        <table className="strip">
          <caption className="sr-only">Key figures, now and with selected controls</caption>
          <thead>
            <tr>
              <td />
              <th scope="col">Chance of any breach</th>
              <th scope="col">Expected yearly loss</th>
              <th scope="col">1-in-10 year loss</th>
              <th scope="col">1-in-20 year loss</th>
              <th scope="col">Controls cost</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <span className="key key-before" aria-hidden="true" />
                Now
              </th>
              <td><Fig value={r.before.pAny} fmt={(v) => pct(v)} /></td>
              <td><Fig value={r.before.mean} fmt={(v) => money(v)} /></td>
              <td><Fig value={r.before.p90} fmt={(v) => money(v)} /></td>
              <td><Fig value={r.before.p95} fmt={(v) => money(v)} /></td>
              <td className="muted">$0</td>
            </tr>
            <tr data-dim={!has || undefined}>
              <th scope="row">
                <span className="key key-after" aria-hidden="true" />
                With controls
              </th>
              <td><Fig value={r.after.pAny} fmt={(v) => pct(v)} /></td>
              <td><Fig value={r.after.mean} fmt={(v) => money(v)} /></td>
              <td><Fig value={r.after.p90} fmt={(v) => money(v)} /></td>
              <td><Fig value={r.after.p95} fmt={(v) => money(v)} /></td>
              <td><Fig value={r.selectedCost} fmt={(v) => money(v)} /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  )
}
