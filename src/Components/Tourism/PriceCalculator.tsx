import { calculateEstimate, formatNaira, type TourismRates } from "../../utils/tourismPricing"

interface PriceSummaryProps {
  days: number
  travellers: number
  rates: TourismRates
  tone?: "light" | "dark"
}

/** The estimate and how it was worked out. Shared by the package page, booking form and review step. */
export function PriceSummary({ days, travellers, rates, tone = "light" }: PriceSummaryProps) {
  const estimate = calculateEstimate(days, travellers, rates)
  const dark = tone === "dark"
  const working =
    estimate.rate === "solo"
      ? `${days} ${days === 1 ? "day" : "days"} × ${formatNaira(estimate.perPersonPerDay)} solo rate`
      : `${days} ${days === 1 ? "day" : "days"} × ${travellers} travellers × ${formatNaira(estimate.perPersonPerDay)}`

  return (
    <div>
      <p className={`text-sm ${dark ? "text-white/80" : "text-[#4A5A33]"}`}>Estimated package price</p>
      <p
        className={`mt-1 text-4xl font-semibold tabular-nums tracking-tight ${dark ? "text-[#97E12B]" : "text-[#141E03]"}`}
        aria-live="polite"
      >
        {formatNaira(estimate.total)}
      </p>
      <p className={`mt-1 text-sm tabular-nums ${dark ? "text-white/80" : "text-[#4A5A33]"}`}>{working}</p>
      <p className={`mt-3 text-xs leading-relaxed ${dark ? "text-white/70" : "text-[#4A5A33]"}`}>
        Excludes hotel accommodation and any add-ons, which are quoted separately. Your final quotation may vary with
        your activities, group size and special arrangements.
      </p>
    </div>
  )
}
