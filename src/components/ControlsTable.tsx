import { Plus, X } from 'lucide-react'
import { useId } from 'react'
import type { Control, ModelResult } from '../model/simulate'
import { money, rosiText } from '../lib/format'
import { NumberField } from './NumberField'

interface Props {
  controls: Control[]
  r: ModelResult
  onChange: (id: string, patch: Partial<Control>) => void
  onAdd: () => void
  onRemove: (id: string) => void
}

export function ControlsTable({ controls, r, onChange, onAdd, onRemove }: Props) {
  const rank = new Map(r.ranking.map((x, i) => [x.control.id, { ...x, rank: i + 1 }]))
  const n = r.selected.length
  const sumAlone = r.selected.reduce((s, c) => s + (rank.get(c.id)?.riskReduced ?? 0), 0)
  const noteId = useId()

  return (
    <section className="section" aria-labelledby="controls-h">
      <div className="section-head">
        <div>
          <h2 id="controls-h">What each control is worth</h2>
          <p className="section-sub">
            Each control is simulated on its own against today's risk, then ranked by net benefit: risk removed minus
            what it costs. All figures are per year; costs and effects are editable assumptions.
          </p>
        </div>
        <button type="button" className="btn btn-quiet btn-sm" onClick={onAdd}>
          <Plus size={14} aria-hidden="true" />
          Add a control
        </button>
      </div>

      <div className="table-scroll" tabIndex={0} role="region" aria-label="Controls table, scrolls sideways on small screens">
        <table className="controls">
          <thead>
            <tr>
              <th scope="col" className="c-rank">Rank</th>
              <th scope="col" className="c-on">In plan</th>
              <th scope="col" className="c-name">Control</th>
              <th scope="col" className="num">Cost / yr</th>
              <th scope="col" className="num">Breaches prevented</th>
              <th scope="col" className="num">Cost per breach cut</th>
              <th scope="col" className="num">Risk removed</th>
              <th scope="col" className="num">Net benefit</th>
              <th scope="col" className="num">
                <abbr title="Return on security investment: (risk removed − cost) ÷ cost">ROSI</abbr>
              </th>
            </tr>
          </thead>
          <tbody>
            {controls.map((c) => {
              const x = rank.get(c.id)
              const loses = (x?.netBenefit ?? 0) < 0
              const custom = c.id.startsWith('custom-')
              return (
                <tr key={c.id} data-on={c.enabled || undefined}>
                  <td className="c-rank" data-label="Rank">
                    <span className="rank">{x?.rank}</span>
                  </td>
                  <td className="c-on" data-label="In plan">
                    <input
                      type="checkbox"
                      className="switch"
                      checked={c.enabled}
                      onChange={(e) => onChange(c.id, { enabled: e.target.checked })}
                      aria-label={`Include ${c.name} in the plan`}
                    />
                  </td>
                  <td className="c-name">
                    {custom ? (
                      <div className="name-edit">
                        <label className="sr-only" htmlFor={`name-${c.id}`}>Control name</label>
                        <input id={`name-${c.id}`} value={c.name} onChange={(e) => onChange(c.id, { name: e.target.value })} />
                        <button type="button" className="btn btn-quiet btn-icon btn-xs" aria-label={`Remove ${c.name}`} onClick={() => onRemove(c.id)}>
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <span className="c-title">
                        <span className="rank rank-inline" aria-hidden="true">{x?.rank}</span>
                        {c.name}
                      </span>
                    )}
                    <span className="c-why">{c.rationale}</span>
                  </td>
                  <td className="num" data-label="Cost / yr">
                    <NumberField hideLabel label={`${c.name} yearly cost, thousands of dollars`} value={c.annualCost} onChange={(v) => onChange(c.id, { annualCost: v })} scale={1e3} prefix="$" suffix="K" step={5} decimals={0} max={100000} className="field-cell" />
                  </td>
                  <td className="num" data-label="Breaches prevented">
                    <NumberField hideLabel label={`${c.name}: share of breaches prevented, percent`} value={c.freqCut} onChange={(v) => onChange(c.id, { freqCut: v })} scale={0.01} suffix="%" step={1} decimals={0} max={100} className="field-cell field-pct" />
                  </td>
                  <td className="num" data-label="Cost per breach cut">
                    <NumberField hideLabel label={`${c.name}: share of each breach's cost removed, percent`} value={c.lossCut} onChange={(v) => onChange(c.id, { lossCut: v })} scale={0.01} suffix="%" step={1} decimals={0} max={100} className="field-cell field-pct" />
                  </td>
                  <td className="num fig-cell" data-label="Risk removed">{money(x?.riskReduced ?? 0)}</td>
                  <td className="num fig-cell" data-label="Net benefit">
                    <span className={loses ? 'neg' : ''}>{money(x?.netBenefit ?? 0, { sign: true })}</span>
                    {loses && <span className="flag">Doesn't pay back</span>}
                  </td>
                  <td className="num fig-cell" data-label="ROSI">{rosiText(x?.rosi ?? 0)}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr>
              <td className="f-empty" />
              <td className="f-empty" />
              <th scope="row" className="c-name">
                {n === 0 ? 'No controls in the plan' : `Plan total: ${n} control${n === 1 ? '' : 's'} together`}
                {n > 1 && (
                  <span className="c-why" id={noteId}>
                    Less than the {money(sumAlone)} the controls remove one at a time, because they overlap: a breach MFA
                    prevents can't also be shortened by monitoring.
                  </span>
                )}
              </th>
              <td className="num fig-cell" data-label="Cost / yr">{money(r.selectedCost)}</td>
              <td className="f-empty" />
              <td className="f-empty" />
              <td className="num fig-cell" data-label="Risk removed">{money(r.combinedReduction)}</td>
              <td className="num fig-cell" data-label="Net benefit">
                <span className={r.combinedNet < 0 ? 'neg' : ''}>{money(r.combinedNet, { sign: true })}</span>
              </td>
              <td className="num fig-cell" data-label="ROSI">{n ? rosiText(r.combinedRosi) : '—'}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
