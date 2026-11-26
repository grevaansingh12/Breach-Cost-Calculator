import { useId, useState } from 'react'

interface Props {
  label: string
  /** Hide the label visually but keep it for screen readers. */
  hideLabel?: boolean
  value: number
  onChange: (v: number) => void
  /** Displayed value = stored value / scale (e.g. 1e6 for $M, 0.01 for %). */
  scale?: number
  prefix?: string
  suffix?: string
  step?: number
  min?: number
  max?: number
  decimals?: number
  describedBy?: string
  className?: string
}

/**
 * Text-backed numeric input: keeps what the visitor is typing (including
 * half-typed values like "6." or "") and only commits parseable numbers.
 */
export function NumberField({
  label,
  hideLabel,
  value,
  onChange,
  scale = 1,
  prefix,
  suffix,
  step = 1,
  min = 0,
  max,
  decimals = 2,
  describedBy,
  className,
}: Props) {
  const id = useId()
  const errId = `${id}-err`
  const format = (v: number) => String(Number((v / scale).toFixed(decimals)))
  const [text, setText] = useState(format(value))
  const [invalid, setInvalid] = useState(false)

  const [seen, setSeen] = useState(value)

  // Sync during render when the value changes from outside (reset, benchmark buttons),
  // unless the change came from this field's own typing.
  if (seen !== value) {
    setSeen(value)
    const parsed = Number(text)
    if (text === '' || !Number.isFinite(parsed) || Math.abs(parsed * scale - value) > 1e-9) {
      setText(format(value))
      setInvalid(false)
    }
  }

  const commit = (raw: string) => {
    setText(raw)
    const n = Number(raw)
    const ok = raw.trim() !== '' && Number.isFinite(n) && n >= min && (max === undefined || n <= max)
    setInvalid(!ok)
    if (ok) onChange(n * scale)
  }

  const nudge = (dir: 1 | -1) => {
    const cur = Number(text)
    const base = Number.isFinite(cur) ? cur : value / scale
    let next = Number((base + dir * step).toFixed(6))
    if (next < min) next = min
    if (max !== undefined && next > max) next = max
    commit(String(next))
  }

  return (
    <div className={`field ${className ?? ''}`} data-invalid={invalid || undefined}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'field-label'}>
        {label}
      </label>
      <div className="field-box">
        {prefix && <span className="field-affix" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={text}
          aria-invalid={invalid || undefined}
          aria-describedby={[invalid ? errId : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined}
          onChange={(e) => commit(e.target.value)}
          onBlur={() => {
            if (invalid) {
              setText(format(value))
              setInvalid(false)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault()
              nudge(1)
            } else if (e.key === 'ArrowDown') {
              e.preventDefault()
              nudge(-1)
            }
          }}
        />
        {suffix && <span className="field-affix" aria-hidden="true">{suffix}</span>}
      </div>
      {invalid && (
        <span id={errId} className="field-error">
          {max !== undefined ? `Use ${min}–${max.toLocaleString('en-US')}` : `Use a number ≥ ${min}`}
        </span>
      )}
    </div>
  )
}
