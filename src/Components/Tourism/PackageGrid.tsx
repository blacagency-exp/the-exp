import { styles } from "../../constants/styles"
import type { TourPackage } from "../../data/tourism"
import { calculateEstimate, formatNaira, type TourismRates } from "../../utils/tourismPricing"
import { PackageCard } from "./PackageCard"

interface PackageGridProps {
  packages: TourPackage[]
  rates: TourismRates
}

/**
 * Cards alternate between a narrow and a wide column (5/7, then 7/5) so the grid has
 * a rhythm. A package left over at the end takes the whole row.
 */
function placement(index: number, total: number): { cls: string; layout: "stacked" | "full" } {
  if (total % 2 === 1 && index === total - 1) return { cls: "lg:col-span-12", layout: "full" }
  const flipped = Math.floor(index / 2) % 2 === 1
  const narrow = (index % 2 === 0) !== flipped
  return { cls: narrow ? "lg:col-span-5" : "lg:col-span-7", layout: "stacked" }
}

export function PackageGrid({ packages, rates }: PackageGridProps) {
  const solo = rates.soloRatePerDay
  const group = rates.groupRatePerPersonPerDay

  return (
    <section id="packages" className="scroll-mt-24 bg-[#F5FFEB] py-16 sm:py-24">
      <div className={styles.section.container}>
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-[#141E03] sm:text-5xl">Tour packages</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#1B2E02]/80">
            Five ways to see Plateau, from a day in the city to a week across the highlands. Every package is priced per
            person, per day.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-12">
          {packages.map((pkg, i) => {
            const { cls, layout } = placement(i, packages.length)
            return (
              <div key={pkg.slug} className={`${cls} ${layout === "full" ? "md:col-span-2" : ""}`}>
                <PackageCard pkg={pkg} rates={rates} layout={layout} />
              </div>
            )
          })}
        </div>

        <div className="mt-20 grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <div>
            <h3 className="text-2xl font-semibold tracking-tight text-[#141E03] sm:text-3xl">How the price works</h3>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-[#1B2E02]/85">
              Travelling alone is {formatNaira(solo)} a day. In a group of two or more, each person pays {formatNaira(group)} a day.
            </p>
            <p className="mt-3 max-w-[48ch] leading-relaxed text-[#4A5A33]">
              Group pricing applies to bookings of at least two travellers. Displayed totals are illustrative and exclude
              accommodation. Final quotations may vary with group size, selected activities and special arrangements.
            </p>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-[#141E03]/10">
            <table className="w-full min-w-[28rem] text-left text-sm sm:text-base">
              <caption className="sr-only">Illustrative package pricing</caption>
              <thead>
                <tr className="border-b border-[#141E03]/15 text-[#4A5A33]">
                  <th scope="col" className="px-5 py-3.5 font-medium">Duration</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-medium">Solo traveller</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-medium">Per person (2+ guests)</th>
                </tr>
              </thead>
              <tbody className="tabular-nums text-[#141E03]">
                {packages.map((pkg) => (
                  <tr key={pkg.slug} className="border-b border-[#141E03]/10 last:border-0">
                    <th scope="row" className="px-5 py-3.5 font-semibold">{pkg.days} {pkg.days === 1 ? "day" : "days"}</th>
                    <td className="px-5 py-3.5 text-right">{formatNaira(calculateEstimate(pkg.days, 1, rates).total)}</td>
                    <td className="px-5 py-3.5 text-right">{formatNaira(calculateEstimate(pkg.days, 2, rates).total / 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  )
}
