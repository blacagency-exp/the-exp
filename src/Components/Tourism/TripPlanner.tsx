import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Minus, Plus } from "lucide-react"
import type { TourPackage } from "../../data/tourism"
import { calculateEstimate, formatNaira, type TourismRates } from "../../utils/tourismPricing"

interface TripPlannerProps {
  packages: TourPackage[]
  rates: TourismRates
}

const MAX_TRAVELLERS = 20

const stepButton =
  "flex h-11 w-11 items-center justify-center rounded-full border border-[#141E03]/25 text-[#141E03] transition-colors hover:bg-[#F5FFEB] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"

/**
 * The hero's working part: choose an experience and a group size, see the estimate,
 * and carry both choices into the request form.
 */
export function TripPlanner({ packages, rates }: TripPlannerProps) {
  const [slug, setSlug] = useState("")
  const [travellers, setTravellers] = useState(2)

  const chosen = packages.find((p) => p.slug === slug) ?? packages[0]
  if (!chosen) return null

  const estimate = calculateEstimate(chosen.days, travellers, rates)
  const search = new URLSearchParams({ package: chosen.slug, adults: String(travellers) })

  return (
    <div className="rounded-3xl bg-white p-5 shadow-[0_2px_4px_rgba(20,30,3,0.06),0_24px_48px_-16px_rgba(20,30,3,0.35)] sm:p-6 lg:p-7">
      <div className="grid gap-5 lg:grid-cols-[1.5fr_auto_1fr_auto] lg:items-end lg:gap-8">
        <div>
          <label htmlFor="planner-package" className="block text-sm font-medium text-[#1B2E02]">
            Experience
          </label>
          <select
            id="planner-package"
            value={chosen.slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#141E03]/25 bg-white px-4 py-3 text-base text-[#141E03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A8E00]"
          >
            {packages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.title} · {p.days} {p.days === 1 ? "day" : "days"}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span id="planner-travellers-label" className="block text-sm font-medium text-[#1B2E02]">
            Travellers
          </span>
          <div className="mt-1.5 flex items-center gap-3" role="group" aria-labelledby="planner-travellers-label">
            <button
              type="button"
              className={stepButton}
              onClick={() => setTravellers((n) => Math.max(1, n - 1))}
              disabled={travellers <= 1}
              aria-label="Fewer travellers"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <output className="min-w-8 text-center text-xl font-semibold tabular-nums text-[#141E03]" aria-live="polite">
              {travellers}
            </output>
            <button
              type="button"
              className={stepButton}
              onClick={() => setTravellers((n) => Math.min(MAX_TRAVELLERS, n + 1))}
              disabled={travellers >= MAX_TRAVELLERS}
              aria-label="More travellers"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div>
          <p className="text-sm text-[#4A5A33]">Estimated package price</p>
          <p className="text-3xl font-semibold tabular-nums tracking-tight text-[#141E03]">{formatNaira(estimate.total)}</p>
          <p className="text-sm tabular-nums text-[#4A5A33]">
            {travellers === 1
              ? `${formatNaira(estimate.perPersonPerDay)} a day, solo`
              : `${formatNaira(estimate.perPersonPerDay)} per person, per day`}
          </p>
        </div>

        <Link
          to={`/tourism/book?${search.toString()}`}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141E03] px-7 py-4 text-base font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
        >
          Request this trip
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
      <p className="mt-4 text-sm text-[#4A5A33]">Excludes accommodation and add-ons. You pay nothing until your itinerary and quotation are confirmed.</p>
    </div>
  )
}
