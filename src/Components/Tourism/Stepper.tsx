import { Minus, Plus } from "lucide-react"

interface StepperProps {
  id: string
  label: string
  hint?: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  error?: string
}

/** Number input with big +/- buttons: easy to tap on a phone, still a real number field for keyboards. */
export function Stepper({ id, label, hint, value, min, max, onChange, error }: StepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  const button =
    "flex h-11 w-11 items-center justify-center rounded-full border border-[#141E03]/25 bg-white text-[#141E03] transition-colors hover:bg-[#F5FFEB] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-[#1B2E02]">
        {label}
      </label>
      {hint && <p className="text-xs text-[#4A5A33]">{hint}</p>}
      <div className="mt-2 flex items-center gap-3">
        <button type="button" className={button} aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <input
          id={id}
          name={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number.parseInt(e.target.value || String(min), 10) || min))}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 w-16 rounded-lg border border-[#141E03]/25 bg-white text-center text-base font-semibold tabular-nums text-[#141E03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button type="button" className={button} aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(clamp(value + 1))}>
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
