/**
 * FAIR-lite Monte Carlo engine.
 *
 * Each simulated year:
 *   1. Draw this year's breach rate λ from a PERT(min, most likely, max) distribution.
 *   2. Draw how many breaches happen: N ~ Poisson(λ).
 *   3. Draw a loss for each breach from PERT(min, most likely, max).
 *   4. Annual loss = sum of those losses.
 *
 * Controls scale the inputs:
 *   λ_after    = λ × Π(1 − frequency cut)
 *   loss_after = loss × Π(1 − loss cut)
 *
 * Common random numbers: every scenario (current risk, each control alone, all
 * selected controls) reuses the same random draws for the same simulated year.
 * The Poisson count uses inverse-transform sampling with a fixed uniform, so a
 * lower rate can only ever produce the same number of breaches or fewer. The
 * difference between scenarios therefore comes from the controls, not from noise.
 */

export interface Triad {
  min: number
  likely: number
  max: number
}

export interface Control {
  id: string
  name: string
  annualCost: number
  /** 0–1: share of breaches this control prevents */
  freqCut: number
  /** 0–1: share of each breach's cost this control removes */
  lossCut: number
  enabled: boolean
  rationale: string
}

export interface SimSettings {
  trials: number
  seed: number
}

/** Base random draws that do not depend on any control. */
export interface BaseDraws {
  trials: number
  lambda: Float64Array
  uPoisson: Float64Array
  /** Baseline breach count per year (the upper bound for any scenario). */
  count: Uint16Array
  /** Start offset into `losses` for each year. */
  offset: Uint32Array
  losses: Float64Array
}

export interface Summary {
  mean: number
  median: number
  p90: number
  p95: number
  p99: number
  pAny: number
  /** Annual losses sorted ascending (for the exceedance curve). */
  sorted: Float64Array
}

// ---------- Random numbers ----------

/** Mixes integers into a 32-bit seed (splitmix-style). */
function hash(a: number, b: number, c: number): number {
  let h = (a ^ 0x9e3779b9) >>> 0
  h = Math.imul(h ^ (b + 0x7f4a7c15), 0x85ebca6b) >>> 0
  h = Math.imul(h ^ (h >>> 13) ^ (c + 0x165667b1), 0xc2b2ae35) >>> 0
  return (h ^ (h >>> 16)) >>> 0
}

/** Mulberry32: small, fast, seeded PRNG returning [0, 1). */
function mulberry32(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function normal(rand: () => number): number {
  // Box–Muller
  let u = 0
  while (u === 0) u = rand()
  const v = rand()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

/** Marsaglia–Tsang gamma sampler (shape ≥ 1, which PERT always gives). */
function gamma(shape: number, rand: () => number): number {
  const d = shape - 1 / 3
  const c = 1 / Math.sqrt(9 * d)
  for (;;) {
    let x: number
    let v: number
    do {
      x = normal(rand)
      v = 1 + c * x
    } while (v <= 0)
    v = v * v * v
    const u = rand()
    if (u < 1 - 0.0331 * x ** 4) return d * v
    if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v
  }
}

/** PERT(min, most likely, max) via a scaled Beta distribution. */
export function pert(t: Triad, rand: () => number): number {
  const { min, likely, max } = normalizeTriad(t)
  if (max - min < 1e-12) return min
  const alpha = 1 + (4 * (likely - min)) / (max - min)
  const beta = 1 + (4 * (max - likely)) / (max - min)
  const x = gamma(alpha, rand)
  const y = gamma(beta, rand)
  return min + (x / (x + y)) * (max - min)
}

export function pertMean(t: Triad): number {
  const { min, likely, max } = normalizeTriad(t)
  return (min + 4 * likely + max) / 6
}

/** Keeps min ≤ likely ≤ max even if a visitor types them out of order. */
export function normalizeTriad(t: Triad): Triad {
  const min = Math.max(0, Math.min(t.min, t.likely, t.max))
  const max = Math.max(t.min, t.likely, t.max, 0)
  const likely = Math.min(Math.max(t.likely, min), max)
  return { min, likely, max }
}

/** Inverse-transform Poisson: smallest k with CDF(k) ≥ u. */
function poissonInv(u: number, lambda: number): number {
  if (lambda <= 0) return 0
  let p = Math.exp(-lambda)
  let cdf = p
  let k = 0
  while (u > cdf && k < 1000) {
    k++
    p *= lambda / k
    cdf += p
  }
  return k
}

// ---------- Simulation ----------

const STREAM_LAMBDA = 1
const STREAM_POISSON = 2
const STREAM_LOSS = 3

/** Hard limits, enforced in the engine as well as the UI (defense in depth). */
export const LIMITS = { maxTrials: 50_000, maxRate: 20, maxLoss: 1e10 } as const

function clampTriad(t: Triad, max: number): Triad {
  const c = (x: number) => (Number.isFinite(x) ? Math.min(Math.max(x, 0), max) : 0)
  return { min: c(t.min), likely: c(t.likely), max: c(t.max) }
}

export function drawBase(rawFreq: Triad, rawLoss: Triad, s: SimSettings): BaseDraws {
  const freq = clampTriad(rawFreq, LIMITS.maxRate)
  const loss = clampTriad(rawLoss, LIMITS.maxLoss)
  const n = Math.min(Math.max(1, Math.floor(Number.isFinite(s.trials) ? s.trials : 1)), LIMITS.maxTrials)
  const lambda = new Float64Array(n)
  const uPoisson = new Float64Array(n)
  const count = new Uint16Array(n)
  const offset = new Uint32Array(n + 1)
  const lossList: number[] = []

  for (let i = 0; i < n; i++) {
    lambda[i] = pert(freq, mulberry32(hash(s.seed, i, STREAM_LAMBDA)))
    uPoisson[i] = mulberry32(hash(s.seed, i, STREAM_POISSON))()
    const k = poissonInv(uPoisson[i], lambda[i])
    count[i] = k
    offset[i] = lossList.length
    const r = mulberry32(hash(s.seed, i, STREAM_LOSS))
    for (let j = 0; j < k; j++) lossList.push(pert(loss, r))
  }
  offset[n] = lossList.length
  return { trials: n, lambda, uPoisson, count, offset, losses: Float64Array.from(lossList) }
}

/** Annual losses for one scenario defined by total frequency and loss multipliers. */
export function runScenario(base: BaseDraws, freqMult: number, lossMult: number): Float64Array {
  const out = new Float64Array(base.trials)
  for (let i = 0; i < base.trials; i++) {
    const k =
      freqMult >= 1 ? base.count[i] : Math.min(base.count[i], poissonInv(base.uPoisson[i], base.lambda[i] * freqMult))
    let sum = 0
    const o = base.offset[i]
    for (let j = 0; j < k; j++) sum += base.losses[o + j]
    out[i] = sum * lossMult
  }
  return out
}

function quantile(sorted: Float64Array, q: number): number {
  if (sorted.length === 0) return 0
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos)
  const hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

export function summarize(annual: Float64Array): Summary {
  const sorted = Float64Array.from(annual).sort()
  let total = 0
  let any = 0
  for (let i = 0; i < annual.length; i++) {
    total += annual[i]
    if (annual[i] > 0) any++
  }
  return {
    mean: total / annual.length,
    median: quantile(sorted, 0.5),
    p90: quantile(sorted, 0.9),
    p95: quantile(sorted, 0.95),
    p99: quantile(sorted, 0.99),
    pAny: any / annual.length,
    sorted,
  }
}

/** Share of simulated years whose loss is above x. */
export function exceedance(sorted: Float64Array, x: number): number {
  // binary search for first index with value > x
  let lo = 0
  let hi = sorted.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (sorted[mid] > x) hi = mid
    else lo = mid + 1
  }
  return (sorted.length - lo) / sorted.length
}

export interface ControlResult {
  control: Control
  /** Expected annual loss reduced by this control on its own. */
  riskReduced: number
  netBenefit: number
  /** Return on security investment: (risk reduced − cost) / cost. */
  rosi: number
}

export interface ModelResult {
  before: Summary
  after: Summary
  selected: Control[]
  selectedCost: number
  combinedReduction: number
  combinedNet: number
  combinedRosi: number
  ranking: ControlResult[]
}

export function multipliers(controls: Control[]): { freq: number; loss: number } {
  let freq = 1
  let loss = 1
  for (const c of controls) {
    freq *= 1 - clamp01(c.freqCut)
    loss *= 1 - clamp01(c.lossCut)
  }
  return { freq, loss }
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(x) ? x : 0))
}

export function runModel(base: BaseDraws, controls: Control[]): ModelResult {
  const before = summarize(runScenario(base, 1, 1))
  const selected = controls.filter((c) => c.enabled)
  const m = multipliers(selected)
  const after = summarize(runScenario(base, m.freq, m.loss))
  const selectedCost = selected.reduce((s, c) => s + Math.max(0, c.annualCost), 0)
  const combinedReduction = before.mean - after.mean

  const ranking = controls
    .map((control) => {
      const mm = multipliers([control])
      const alone = summarize(runScenario(base, mm.freq, mm.loss))
      const riskReduced = before.mean - alone.mean
      const cost = Math.max(0, control.annualCost)
      return {
        control,
        riskReduced,
        netBenefit: riskReduced - cost,
        rosi: cost > 0 ? (riskReduced - cost) / cost : Number.POSITIVE_INFINITY,
      }
    })
    .sort((a, b) => b.netBenefit - a.netBenefit)

  return {
    before,
    after,
    selected,
    selectedCost,
    combinedReduction,
    combinedNet: combinedReduction - selectedCost,
    combinedRosi: selectedCost > 0 ? (combinedReduction - selectedCost) / selectedCost : 0,
    ranking,
  }
}
