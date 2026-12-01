import { Dices, RotateCcw } from 'lucide-react'
import type { SimSettings, Triad } from '../model/simulate'
import { normalizeTriad, pertMean } from '../model/simulate'
import { BENCHMARKS } from '../model/defaults'
import { cadence, money } from '../lib/format'
import { NumberField } from './NumberField'

/** Upper bound on breaches per year: keeps the simulation fast and memory-bounded in the browser. */
const MAX_RATE = 20

interface Props {
  freq: Triad
  loss: Triad
  sim: SimSettings
  onFreq: (t: Triad) => void
  onLoss: (t: Triad) => void
  onSim: (s: SimSettings) => void
  onReset: () => void
}

export function Assumptions({ freq, loss, sim, onFreq, onLoss, onSim, onReset }: Props) {
  const fOrder = freq.min <= freq.likely && freq.likely <= freq.max
  const lOrder = loss.min <= loss.likely && loss.likely <= loss.max
  const fMean = pertMean(normalizeTriad(freq))

  return (
    <aside className="panel" aria-labelledby="assume-h">
      <div className="panel-head">
        <h2 id="assume-h">Assumptions</h2>
        <button type="button" className="btn btn-quiet btn-sm" onClick={onReset}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset
        </button>
      </div>

      <fieldset className="group">
        <legend>Material breaches per year</legend>
        <div className="triad">
          <NumberField label="Low" value={freq.min} onChange={(v) => onFreq({ ...freq, min: v })} step={0.05} max={MAX_RATE} describedBy="freq-help" />
          <NumberField label="Most likely" value={freq.likely} onChange={(v) => onFreq({ ...freq, likely: v })} step={0.05} max={MAX_RATE} describedBy="freq-help" />
          <NumberField label="High" value={freq.max} onChange={(v) => onFreq({ ...freq, max: v })} step={0.05} max={MAX_RATE} describedBy="freq-help" />
        </div>
        <p id="freq-help" className="help" data-warn={!fOrder || undefined}>
          {fOrder
            ? `On average ${cadence(fMean)}.`
            : 'Low, most likely and high are out of order. The model sorts them for you.'}
        </p>
      </fieldset>

      <fieldset className="group">
        <legend>Cost of one breach</legend>
        <div className="triad">
          <NumberField label="Low" value={loss.min} onChange={(v) => onLoss({ ...loss, min: v })} scale={1e6} prefix="$" suffix="M" step={0.1} max={10000} describedBy="loss-help" />
          <NumberField label="Most likely" value={loss.likely} onChange={(v) => onLoss({ ...loss, likely: v })} scale={1e6} prefix="$" suffix="M" step={0.1} max={10000} describedBy="loss-help" />
          <NumberField label="High" value={loss.max} onChange={(v) => onLoss({ ...loss, max: v })} scale={1e6} prefix="$" suffix="M" step={0.1} max={10000} describedBy="loss-help" />
        </div>
        <p id="loss-help" className="help" data-warn={!lOrder || undefined}>
          {lOrder
            ? 'Detection, notification, response and lost business, per breach.'
            : 'Low, most likely and high are out of order. The model sorts them for you.'}
        </p>
        <div className="bench" role="group" aria-label="Set most likely cost to an IBM 2026 benchmark">
          <p className="bench-label">Set most likely to an IBM 2026 average</p>
          <div className="bench-row">
            {BENCHMARKS.map((b) => {
              const on = Math.abs(loss.likely - b.value) < 1
              return (
                <button
                  key={b.label}
                  type="button"
                  className="chip"
                  aria-pressed={on}
                  onClick={() => onLoss({ ...loss, likely: b.value, max: Math.max(loss.max, b.value) })}
                >
                  <span>{b.label.replace(' avg.', '')}</span>
                  <span className="chip-fig">{money(b.value, { digits: 2 })}</span>
                </button>
              )
            })}
          </div>
        </div>
      </fieldset>

      <fieldset className="group">
        <legend>Simulation</legend>
        <div className="sim-row">
          <div className="field">
            <label htmlFor="trials" className="field-label">
              Simulated years
            </label>
            <div className="field-box">
              <select id="trials" value={sim.trials} onChange={(e) => onSim({ ...sim, trials: Number(e.target.value) })}>
                <option value={2000}>2,000</option>
                <option value={10000}>10,000</option>
                <option value={50000}>50,000</option>
              </select>
            </div>
          </div>
          <NumberField label="Seed" value={sim.seed} onChange={(v) => onSim({ ...sim, seed: Math.round(v) })} decimals={0} max={4294967295} describedBy="seed-help" />
          <button
            type="button"
            className="btn btn-quiet btn-icon"
            aria-label="New random seed"
            title="New random seed"
            onClick={() => onSim({ ...sim, seed: Math.floor(Math.random() * 1e6) })}
          >
            <Dices size={18} aria-hidden="true" />
          </button>
        </div>
        <p id="seed-help" className="help">
          Same seed, same results. Change it to see how much the figures move from sampling alone.
        </p>
      </fieldset>
    </aside>
  )
}
