import { useState } from 'react'
import type { ModelResult, Triad, SimSettings } from '../model/simulate'
import { money, pct, rosiText, cadence } from '../lib/format'
import { pertMean, normalizeTriad } from '../model/simulate'
import { ExceedanceChart } from './ExceedanceChart'

interface Props {
  r: ModelResult
  company: string
  freq: Triad
  loss: Triad
  sim: SimSettings
}

/** One-page executive brief: shown at #brief on screen and always used for printing. */
export function Brief({ r, company, freq, loss, sim }: Props) {
  const [date] = useState(() =>
    new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
  )
  const fund = r.ranking.filter((x) => x.netBenefit > 0)
  const skip = r.ranking.filter((x) => x.netBenefit <= 0)
  const n = r.selected.length
  const fn = normalizeTriad(freq)
  const ln = normalizeTriad(loss)

  return (
    <article className="brief" aria-labelledby="brief-h">
      <header className="brief-head">
        <div>
          <p className="brief-meta">Cyber risk brief · {company} (fictional) · {date}</p>
          <h1 id="brief-h" tabIndex={-1}>What breach risk costs us, and which controls pay for themselves</h1>
        </div>
      </header>

      <section className="brief-bottom">
        <h2>Bottom line</h2>
        <p>
          We estimate a <strong>{pct(r.before.pAny)}</strong> chance of a material breach in any year. Expected loss is{' '}
          <strong>{money(r.before.mean)}</strong> a year; in a bad year (1 in 20) it reaches{' '}
          <strong>{money(r.before.p95)}</strong>.
        </p>
        {n > 0 ? (
          <p>
            The proposed plan of {n} control{n === 1 ? '' : 's'} costs <strong>{money(r.selectedCost)}</strong> a year and
            lowers expected loss to <strong>{money(r.after.mean)}</strong>, removing {money(r.combinedReduction)} of risk:
            a net {r.combinedNet >= 0 ? 'benefit' : 'cost'} of <strong>{money(Math.abs(r.combinedNet))}</strong> a year
            ({rosiText(r.combinedRosi)} return). The 1-in-20 year loss falls to <strong>{money(r.after.p95)}</strong>.
          </p>
        ) : (
          <p>No controls are proposed in this scenario.</p>
        )}
      </section>

      <div className="brief-cols">
        <section>
          <h2>Range of yearly losses</h2>
          <table className="brief-table">
            <thead>
              <tr>
                <td />
                <th scope="col">Now</th>
                <th scope="col">With plan</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">Chance of any breach</th><td>{pct(r.before.pAny)}</td><td>{pct(r.after.pAny)}</td></tr>
              <tr><th scope="row">Expected yearly loss</th><td>{money(r.before.mean)}</td><td>{money(r.after.mean)}</td></tr>
              <tr><th scope="row">1-in-10 year loss</th><td>{money(r.before.p90)}</td><td>{money(r.after.p90)}</td></tr>
              <tr><th scope="row">1-in-20 year loss</th><td>{money(r.before.p95)}</td><td>{money(r.after.p95)}</td></tr>
              <tr><th scope="row">1-in-100 year loss</th><td>{money(r.before.p99)}</td><td>{money(r.after.p99)}</td></tr>
            </tbody>
          </table>
        </section>
        <section>
          <h2>Chance a year's loss exceeds each amount</h2>
          <ExceedanceChart before={r.before} after={n ? r.after : null} staticWidth={330} height={190} />
          <p className="brief-legend">
            <span className="key key-before" /> Now <span className="key key-after" /> With plan
          </p>
        </section>
      </div>

      <section>
        <h2>Controls ranked by net benefit (each on its own)</h2>
        <table className="brief-table brief-controls">
          <thead>
            <tr>
              <th scope="col">Control</th>
              <th scope="col">In plan</th>
              <th scope="col">Yearly cost</th>
              <th scope="col">Risk removed</th>
              <th scope="col">Net benefit</th>
              <th scope="col">ROSI</th>
            </tr>
          </thead>
          <tbody>
            {r.ranking.map((x) => (
              <tr key={x.control.id}>
                <th scope="row">{x.control.name}</th>
                <td>{x.control.enabled ? 'Yes' : 'No'}</td>
                <td>{money(x.control.annualCost)}</td>
                <td>{money(x.riskReduced)}</td>
                <td>{money(x.netBenefit, { sign: true })}</td>
                <td>{rosiText(x.rosi)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="brief-note">
          {fund.length > 0 && <>Pays for itself: {fund.map((x) => x.control.name).join(', ')}. </>}
          {skip.length > 0 && <>Costs more than it saves at our risk level: {skip.map((x) => x.control.name).join(', ')}.</>}
        </p>
      </section>

      <section className="brief-method">
        <h2>Method and assumptions</h2>
        <p>
          Monte Carlo simulation of {sim.trials.toLocaleString('en-US')} years (FAIR-lite). Breach rate {fn.min}–{fn.max} a
          year, most likely {fn.likely} ({cadence(pertMean(fn))} on average). Cost per breach {money(ln.min)}–{money(ln.max)},
          most likely {money(ln.likely)} (IBM 2026 financial-services average: $6.3M). Control costs and effects are
          estimates, not measured results. Seed {sim.seed}.
        </p>
        <p className="brief-foot">
          Prepared with the Breach Cost Forecast, a portfolio project by Grevaan Singh. Source: IBM Cost of a Data Breach
          Report 2026. Not financial, insurance or legal advice.
        </p>
      </section>
    </article>
  )
}
