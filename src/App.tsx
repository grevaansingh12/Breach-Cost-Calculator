import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, FileText, Printer } from 'lucide-react'
import type { Control, SimSettings, Triad } from './model/simulate'
import { drawBase, runModel } from './model/simulate'
import { COMPANY, DEFAULT_CONTROLS, DEFAULT_FREQ, DEFAULT_LOSS, DEFAULT_SIM } from './model/defaults'
import { money, pct } from './lib/format'
import { Forecast } from './components/Forecast'
import { Assumptions } from './components/Assumptions'
import { ExceedanceChart } from './components/ExceedanceChart'
import { ControlsTable } from './components/ControlsTable'
import { Methodology } from './components/Methodology'
import { Brief } from './components/Brief'

let customCount = 0

export default function App() {
  const [freq, setFreq] = useState<Triad>(DEFAULT_FREQ)
  const [loss, setLoss] = useState<Triad>(DEFAULT_LOSS)
  const [sim, setSim] = useState<SimSettings>(DEFAULT_SIM)
  const [controls, setControls] = useState<Control[]>(DEFAULT_CONTROLS)

  // Defer the heavy recompute so typing stays responsive on slow devices.
  const dFreq = useDeferredValue(freq)
  const dLoss = useDeferredValue(loss)
  const dSim = useDeferredValue(sim)
  const dControls = useDeferredValue(controls)

  const base = useMemo(() => drawBase(dFreq, dLoss, dSim), [dFreq, dLoss, dSim])
  const r = useMemo(() => runModel(base, dControls), [base, dControls])
  const hasPlan = r.selected.length > 0

  // The CFO brief is a view at #brief (works inside sandboxed previews where printing is blocked).
  const [briefOpen, setBriefOpen] = useState(() => window.location.hash === '#brief')
  useEffect(() => {
    const onHash = () => setBriefOpen(window.location.hash === '#brief')
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('show-brief', briefOpen)
    if (briefOpen) document.getElementById('brief-h')?.focus()
    window.scrollTo(0, 0)
  }, [briefOpen])
  const openBrief = () => {
    window.location.hash = 'brief'
  }
  const closeBrief = () => {
    history.pushState(null, '', window.location.pathname + window.location.search)
    setBriefOpen(false)
  }

  const reset = () => {
    setFreq(DEFAULT_FREQ)
    setLoss(DEFAULT_LOSS)
    setSim(DEFAULT_SIM)
    setControls(DEFAULT_CONTROLS)
  }

  const patchControl = (id: string, patch: Partial<Control>) =>
    setControls((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)))

  const addControl = () => {
    customCount++
    setControls((cs) => [
      ...cs,
      {
        id: `custom-${customCount}`,
        name: `New control ${customCount}`,
        annualCost: 100_000,
        freqCut: 0.1,
        lossCut: 0.1,
        enabled: true,
        rationale: 'Your own control. Rename it and set its cost and effects.',
      },
    ])
  }

  return (
    <>
      <div className="app">
        <a className="skip" href="#main">
          Skip to the forecast
        </a>
        <header className="shell">
          <div className="shell-inner">
            <div className="brand">
              <p className="brand-name">Breach Cost Forecast</p>
              <p className="brand-sub">
                <span className="brand-what">FAIR-lite Monte Carlo model of breach losses and control ROI · </span>
                Scenario: {COMPANY.name} (fictional regional fintech)
              </p>
            </div>
            <nav className="shell-actions" aria-label="Page">
              <a className="shell-link" href="#method">
                Methodology
              </a>
              <button type="button" className="btn btn-on-shell" onClick={openBrief}>
                <FileText size={16} aria-hidden="true" />
                CFO brief
              </button>
            </nav>
          </div>
        </header>

        <main id="main" className="page">
          <Forecast r={r} company={COMPANY.name} />

          <div className="work">
            <Assumptions
              freq={freq}
              loss={loss}
              sim={sim}
              onFreq={setFreq}
              onLoss={setLoss}
              onSim={setSim}
              onReset={reset}
            />

            <div className="results">
              <section className="section" aria-labelledby="curve-h">
                <div className="section-head">
                  <div>
                    <h2 id="curve-h">How bad a year can get</h2>
                    <p className="section-sub">
                      Chance that a year's total breach loss is above each amount. Hover or use the arrow keys to read it.
                    </p>
                  </div>
                  <ul className="legend" aria-label="Legend">
                    <li>
                      <span className="key key-before" aria-hidden="true" />
                      Now
                    </li>
                    <li data-dim={!hasPlan || undefined}>
                      <span className="key key-after" aria-hidden="true" />
                      With controls
                    </li>
                  </ul>
                </div>
                <figure className="chart-figure">
                  <ExceedanceChart before={r.before} after={hasPlan ? r.after : null} />
                  <figcaption className="chart-caption">
                    A loss above {money(r.before.p90)} happens in about 1 year in 10 today
                    {hasPlan ? <>; with the selected controls, the 1-in-10 year loss is {money(r.after.p90)}.</> : '.'}
                    {hasPlan && (
                      <span className="gap-note">
                        <span className="key key-gap" aria-hidden="true" />
                        The shaded gap is the {money(r.combinedReduction)} of expected yearly loss the controls remove: the
                        area under each curve equals its expected loss.
                      </span>
                    )}
                  </figcaption>
                </figure>
                <details className="table-view">
                  <summary>Show the curve as a table</summary>
                  <table className="data">
                    <caption className="sr-only">Yearly loss by return period</caption>
                    <thead>
                      <tr>
                        <th scope="col">A year this bad or worse</th>
                        <th scope="col" className="num">Loss now</th>
                        <th scope="col" className="num">With controls</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(
                        [
                          ['1 in 2 (median)', 'median'],
                          ['1 in 10', 'p90'],
                          ['1 in 20', 'p95'],
                          ['1 in 100', 'p99'],
                        ] as const
                      ).map(([label, k]) => (
                        <tr key={k}>
                          <th scope="row">{label}</th>
                          <td className="num">{money(r.before[k])}</td>
                          <td className="num">{hasPlan ? money(r.after[k]) : '—'}</td>
                        </tr>
                      ))}
                      <tr>
                        <th scope="row">Any breach at all</th>
                        <td className="num">{pct(r.before.pAny)} of years</td>
                        <td className="num">{hasPlan ? `${pct(r.after.pAny)} of years` : '—'}</td>
                      </tr>
                    </tbody>
                  </table>
                </details>
              </section>

              <ControlsTable
                controls={controls}
                r={r}
                onChange={patchControl}
                onAdd={addControl}
                onRemove={(id) => setControls((cs) => cs.filter((c) => c.id !== id))}
              />
            </div>
          </div>
        </main>

        <Methodology trials={sim.trials} />

        <footer className="foot">
          <p>
            Built by <strong>Grevaan Singh</strong> · Finance &amp; Technology, Bentley University
          </p>
          <p className="muted">
            {COMPANY.name} is fictional. Figures are illustrative, not advice. Nothing you enter leaves this page.
          </p>
        </footer>
      </div>

      <div className="brief-view">
        <div className="brief-bar">
          <div className="brief-bar-inner">
            <button type="button" className="btn btn-quiet" onClick={closeBrief}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back to the calculator
            </button>
            <div className="brief-bar-actions">
              <button type="button" className="btn btn-on-shell" onClick={() => window.print()}>
                <Printer size={16} aria-hidden="true" />
                Print or save as PDF
              </button>
            </div>
          </div>
        </div>
        <p className="brief-hint">
          One page, US Letter, built from your current inputs. If the print dialog doesn't open (some embedded
          previews block it), open the page on its own and use your browser's Print command.
        </p>
        <div className="brief-scroll">
          <Brief r={r} company={COMPANY.name} freq={dFreq} loss={dLoss} sim={dSim} />
        </div>
      </div>
    </>
  )
}
