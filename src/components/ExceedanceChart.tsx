import { useEffect, useMemo, useRef, useState } from 'react'
import type { Summary } from '../model/simulate'
import { exceedance } from '../model/simulate'
import { money, oneIn, pct, pctSmall } from '../lib/format'
import { useTweenArray } from '../lib/motion'

interface Props {
  before: Summary
  /** Null when no controls are selected. */
  after: Summary | null
  /** Static version for the printed brief. */
  staticWidth?: number
  height?: number
}

const N = 140
const M = { top: 30, right: 18, bottom: 44, left: 56 }

function niceStep(range: number, target: number): number {
  const raw = range / target
  const mag = Math.pow(10, Math.floor(Math.log10(raw)))
  const n = raw / mag
  const step = n >= 5 ? 10 : n >= 2 ? 5 : n >= 1 ? 2 : 1
  return step * mag
}

function niceMax(x: number, target: number): number {
  if (x <= 0) return 1
  const s = niceStep(x, target)
  return Math.ceil(x / s) * s
}

export function ExceedanceChart({ before, after, staticWidth, height = 320 }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(staticWidth ?? 640)
  const [hoverX, setHoverX] = useState<number | null>(null)
  const interactive = staticWidth === undefined

  useEffect(() => {
    if (!interactive || !wrap.current) return
    const el = wrap.current
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.floor(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [interactive])

  // Target geometry in data units; tweened as one array so everything moves together.
  const target = useMemo(() => {
    const xMax = niceMax(Math.max(before.p99 * 1.08, 1e6), 5)
    const yMax = Math.max(0.05, niceMax(before.pAny * 1.12, 5))
    const yb: number[] = []
    const ya: number[] = []
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1)) * xMax
      yb.push(exceedance(before.sorted, x))
      ya.push(after ? exceedance(after.sorted, x) : exceedance(before.sorted, x))
    }
    const q = [before.p90, before.p95, after?.p90 ?? before.p90, after?.p95 ?? before.p95]
    return [xMax, yMax, ...q, ...yb, ...ya]
  }, [before, after])

  const anim = useTweenArray(target)
  const xMax = anim[0]
  const yMax = anim[1]
  const [qB90, qB95, qA90, qA95] = anim.slice(2, 6)
  const yB = anim.slice(6, 6 + N)
  const yA = anim.slice(6 + N)
  // Snap the axis labels to the target scale (only the marks glide).
  const tXMax = target[0]
  const tYMax = target[1]

  const w = width - M.left - M.right
  const h = height - M.top - M.bottom
  const sx = (x: number) => M.left + (x / xMax) * w
  const sy = (y: number) => M.top + h - (Math.min(y, yMax) / yMax) * h

  const line = (ys: number[]) => ys.map((y, i) => `${i ? 'L' : 'M'}${sx((i / (N - 1)) * xMax).toFixed(1)},${sy(y).toFixed(1)}`).join('')
  const area = (ys: number[]) => `${line(ys)}L${sx(xMax).toFixed(1)},${sy(0).toFixed(1)}L${sx(0).toFixed(1)},${sy(0).toFixed(1)}Z`
  // Region between the two curves. Its area equals the expected yearly loss the controls remove.
  const gap = (top: number[], bottom: number[]) => {
    const back = bottom
      .map((y, i) => [i, y] as const)
      .reverse()
      .map(([i, y]) => `L${sx((i / (N - 1)) * xMax).toFixed(1)},${sy(y).toFixed(1)}`)
      .join('')
    return `${line(top)}${back}Z`
  }
  const pulseKey = after ? `${Math.round(after.mean)}-${Math.round(before.mean)}` : 'none'

  const xStep = niceStep(tXMax, width < 480 ? 3 : 5)
  const xTicks: number[] = []
  for (let v = 0; v <= tXMax + 1e-6; v += xStep) xTicks.push(v)
  const yStep = tYMax > 0.3 ? 0.1 : 0.05
  const yTicks: number[] = []
  for (let v = 0; v <= tYMax + 1e-9; v += yStep) yTicks.push(Number(v.toFixed(4)))

  const refs = [
    { p: 0.1, label: '1-in-10 year', qB: qB90, qA: after ? qA90 : undefined },
    { p: 0.05, label: '1-in-20 year', qB: qB95, qA: after ? qA95 : undefined },
  ].filter((r) => r.p <= tYMax)

  const hx = hoverX
  const reading =
    hx !== null
      ? {
          x: hx,
          b: exceedance(before.sorted, hx),
          a: after ? exceedance(after.sorted, hx) : null,
        }
      : null

  const setFromClientX = (clientX: number) => {
    const rect = wrap.current?.getBoundingClientRect()
    if (!rect) return
    const px = clientX - rect.left - M.left
    const x = Math.min(Math.max(px / w, 0), 1) * tXMax
    setHoverX(x)
  }

  const onKey = (e: React.KeyboardEvent) => {
    const step = tXMax / 50
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const cur = hoverX ?? before.p90
      const next = Math.min(Math.max(cur + (e.key === 'ArrowRight' ? step : -step), 0), tXMax)
      setHoverX(next)
    } else if (e.key === 'Escape') {
      setHoverX(null)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setHoverX(0)
    }
  }

  const tipLeft = reading ? Math.min(Math.max(sx(reading.x) + 12, 8), width - 216) : 0
  const flip = reading ? sx(reading.x) > width - 236 : false

  return (
    <div
      ref={wrap}
      className={`lec ${interactive ? 'is-interactive' : ''}`}
      style={staticWidth ? { width: staticWidth } : undefined}
      tabIndex={interactive ? 0 : undefined}
      role={interactive ? 'group' : undefined}
      aria-label={
        interactive
          ? 'Loss exceedance curve. Use left and right arrow keys to read the chance of a yearly loss above a given amount.'
          : undefined
      }
      onKeyDown={interactive ? onKey : undefined}
      onPointerMove={interactive ? (e) => setFromClientX(e.clientX) : undefined}
      onPointerDown={interactive ? (e) => setFromClientX(e.clientX) : undefined}
      onPointerLeave={interactive ? (e) => e.pointerType === 'mouse' && setHoverX(null) : undefined}
      onBlur={interactive ? () => setHoverX(null) : undefined}
    >
      <svg width={width} height={height} aria-hidden="true" className="lec-svg">
        <defs>
          <linearGradient id={`wash-${staticWidth ?? 'live'}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="var(--amber)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--before)" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* grid */}
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={M.left} x2={M.left + w} y1={sy(t)} y2={sy(t)} className={t === 0 ? 'lec-axis' : 'lec-grid'} />
            <text x={M.left - 10} y={sy(t)} dy="0.32em" textAnchor="end" className="lec-tick">
              {pct(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={`x${t}`} x={sx(t)} y={M.top + h + 20} textAnchor={t === 0 ? 'start' : 'middle'} className="lec-tick">
            {t === 0 ? '$0' : money(t, { digits: t >= 1e7 || t % 1e6 === 0 ? 0 : 1 })}
          </text>
        ))}
        <text x={0} y={12} textAnchor="start" className="lec-axis-title">
          Share of years with a loss this big or bigger
        </text>
        <text x={M.left + w} y={height - 6} textAnchor="end" className="lec-axis-title">
          Total breach loss in a year →
        </text>

        {/* return-period reference lines */}
        {refs.map((r) => (
          <g key={r.label}>
            <line x1={M.left} x2={M.left + w} y1={sy(r.p)} y2={sy(r.p)} className="lec-ref" />
            <text x={M.left + w} y={sy(r.p) - 6} textAnchor="end" className="lec-ref-label">
              {r.label}
            </text>
          </g>
        ))}

        {/* series */}
        <path d={area(after ? yA : yB)} fill={`url(#wash-${staticWidth ?? 'live'})`} />
        {after && <path key={pulseKey} d={gap(yB, yA)} className={`lec-gap ${interactive ? 'is-live' : ''}`} />}
        <path d={line(yB)} className="lec-line lec-before" />
        {after && <path d={line(yA)} className="lec-line lec-after" />}

        {/* where each curve crosses the 1-in-10 / 1-in-20 lines */}
        {refs.map((r) => (
          <g key={`m${r.label}`}>
            <circle cx={sx(r.qB)} cy={sy(r.p)} r={4} className="lec-dot lec-dot-before" />
            {after && r.qA !== undefined && <circle cx={sx(r.qA)} cy={sy(r.p)} r={4} className="lec-dot lec-dot-after" />}
          </g>
        ))}

        {/* crosshair */}
        {reading && (
          <g>
            <line x1={sx(reading.x)} x2={sx(reading.x)} y1={M.top} y2={M.top + h} className="lec-cross" />
            <circle cx={sx(reading.x)} cy={sy(reading.b)} r={4.5} className="lec-dot lec-dot-before" />
            {reading.a !== null && <circle cx={sx(reading.x)} cy={sy(reading.a)} r={4.5} className="lec-dot lec-dot-after" />}
          </g>
        )}
      </svg>

      {reading && (
        <div
          className="lec-tip"
          style={{ left: flip ? undefined : tipLeft, right: flip ? width - sx(reading.x) + 12 : undefined, top: M.top + 4 }}
        >
          <p className="lec-tip-head">Loss above {money(reading.x)} in a year</p>
          <p>
            <span className="key key-before" aria-hidden="true" />
            Now: <strong>{pctSmall(reading.b)}</strong>
            <span className="muted tip-odds">{oneIn(reading.b)}</span>
          </p>
          {reading.a !== null && (
            <p>
              <span className="key key-after" aria-hidden="true" />
              With controls: <strong>{pctSmall(reading.a)}</strong>
              <span className="muted tip-odds">{oneIn(reading.a)}</span>
            </p>
          )}
        </div>
      )}

      {interactive && (
        <p className="sr-only" aria-live="polite">
          {reading
            ? `Loss above ${money(reading.x)}: ${pctSmall(reading.b)} of years now${
                reading.a !== null ? `, ${pctSmall(reading.a)} with controls` : ''
              }.`
            : ''}
        </p>
      )}
    </div>
  )
}
