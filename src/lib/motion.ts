import { useEffect, useMemo, useRef, useState } from 'react'

const DURATION = 260

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Exponential ease-out. */
const ease = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

/**
 * Tweens a numeric array toward its new value so curves and figures glide
 * instead of jumping. Arrays of different length snap.
 */
export function useTweenArray(target: number[]): number[] {
  const [value, setValue] = useState(target)
  const from = useRef(target)
  const current = useRef(target)
  const frame = useRef(0)

  useEffect(() => {
    cancelAnimationFrame(frame.current)
    if (reducedMotion() || current.current.length !== target.length) {
      current.current = target
      setValue(target)
      return
    }
    from.current = current.current
    const start = performance.now()
    const tick = (now: number) => {
      const t = ease((now - start) / DURATION)
      const next = target.map((v, i) => from.current[i] + (v - from.current[i]) * t)
      current.current = next
      setValue(next)
      if (t < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.current)
  }, [target])

  return value
}

export function useTween(target: number): number {
  const arr = useTweenArray(useMemo(() => [target], [target]))
  return arr[0]
}
