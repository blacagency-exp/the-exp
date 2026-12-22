import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import type { TourPackage } from "../../data/tourism"
import { calculateEstimate, formatNaira, type TourismRates } from "../../utils/tourismPricing"

interface PackageCardProps {
  pkg: TourPackage
  rates: TourismRates
  /** "full" lays the card out horizontally across the whole row */
  layout?: "stacked" | "full"
}

export function PackageCard({ pkg, rates, layout = "stacked" }: PackageCardProps) {
  const solo = calculateEstimate(pkg.days, 1, rates).total
  const perPerson = calculateEstimate(pkg.days, 2, rates).total / 2
  const detailsPath = `/tourism/packages/${pkg.slug}`
  const full = layout === "full"

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgba(20,30,3,0.06),0_12px_32px_-12px_rgba(20,30,3,0.18)] transition-shadow duration-300 hover:shadow-[0_2px_4px_rgba(20,30,3,0.08),0_24px_48px_-16px_rgba(20,30,3,0.28)] ${full ? "lg:min-h-[28rem] lg:flex-row" : ""}`}
    >
      <Link
        to={detailsPath}
        className={`relative block shrink-0 overflow-hidden ${full ? "h-64 sm:h-80 lg:h-auto lg:w-[56%]" : "h-64 sm:h-72"}`}
        tabIndex={-1}
        aria-hidden="true"
      >
        <img
          src={pkg.image}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[#141E03] px-3.5 py-1.5 text-sm font-semibold text-[#97E12B]">
          {pkg.days} {pkg.days === 1 ? "day" : "days"}
        </span>
      </Link>

      <div className={`flex flex-1 flex-col p-6 sm:p-8 ${full ? "lg:justify-center lg:p-10" : ""}`}>
        <h3 className={`font-semibold leading-tight tracking-tight text-[#141E03] ${full ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
          <Link to={detailsPath} className="hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]">
            {pkg.title}
          </Link>
        </h3>
        <p className={`mt-2 text-[#1B2E02]/80 ${full ? "max-w-[44ch] text-lg" : ""}`}>{pkg.tagline}</p>

        <div className={`${full ? "mt-8" : "mt-auto pt-6"}`}>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-sm text-[#4A5A33]">From</span>
            <span className="text-3xl font-semibold tabular-nums tracking-tight text-[#141E03]">{formatNaira(perPerson)}</span>
            <span className="text-base font-medium text-[#4A5A33]">per person</span>
          </div>
          <p className="mt-0.5 text-sm tabular-nums text-[#4A5A33]">for 2 or more travellers · {formatNaira(solo)} solo</p>

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <Link
              to={detailsPath}
              className="inline-flex flex-1 items-center justify-center whitespace-nowrap rounded-full border border-[#141E03]/30 px-5 py-3 text-sm font-semibold text-[#141E03] transition-colors hover:bg-[#F5FFEB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
            >
              View itinerary
            </Link>
            <Link
              to={`/tourism/book?package=${pkg.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#141E03] px-5 py-3 text-sm font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
            >
              Book this experience
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
