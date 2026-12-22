import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"
import { BaseLayout } from "../Components/layout/BaseLayout"
import { Accordion } from "../Components/Tourism/Accordion"
import { NoticeList } from "../Components/Tourism/LandingSections"
import { PriceSummary } from "../Components/Tourism/PriceCalculator"
import { Stepper } from "../Components/Tourism/Stepper"
import { useTourismContent } from "../hooks/useTourismContent"
import { usePageMeta } from "../hooks/usePageMeta"
import { styles } from "../constants/styles"
import { calculateEstimate, formatNaira } from "../utils/tourismPricing"

export function TourismPackagePage() {
  const { slug } = useParams<{ slug: string }>()
  const { getPackage, settings, status } = useTourismContent()
  const pkg = getPackage(slug)
  const [travellers, setTravellers] = useState(2)

  usePageMeta({
    title: pkg ? pkg.seoTitle || `${pkg.title} | Experience Plateau` : "Tour package | Experience Plateau",
    description: pkg ? pkg.seoDescription || `${pkg.tagline} ${pkg.intro}` : undefined,
    image: pkg?.image,
  })

  if (!pkg) {
    return (
      <BaseLayout>
        <section className="bg-white py-32">
          <div className={`${styles.section.container} max-w-xl text-center`}>
            {status === "loading" ? (
              <p className="text-lg text-[#4A5A33]" role="status">Loading this experience…</p>
            ) : (
              <>
                <h1 className="text-3xl font-semibold text-[#141E03]">We couldn't find that tour package</h1>
                <p className="mt-3 text-[#1B2E02]/80">It may have been renamed or is no longer offered.</p>
                <Link to="/tourism#packages" className="mt-8 inline-flex rounded-full bg-[#141E03] px-7 py-3.5 font-semibold text-[#97E12B]">
                  See all tour packages
                </Link>
              </>
            )}
          </div>
        </section>
      </BaseLayout>
    )
  }

  const inclusions = pkg.inclusions?.length ? pkg.inclusions : settings.inclusions
  const notices = [...(pkg.notices || []), ...settings.notices.filter((n) => !(pkg.notices || []).includes(n))]
  const bookPath = `/tourism/book?package=${encodeURIComponent(pkg.slug)}&adults=${travellers}`
  const perPerson = calculateEstimate(pkg.days, 2, settings.rates).total / 2
  const multiDay = pkg.itinerary.length > 1

  return (
    <BaseLayout>
      <section className="bg-white pb-6 pt-8 sm:pt-12">
        <div className={styles.section.container}>
          <Link
            to="/tourism#packages"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#3F6600] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All tour packages
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-[#141E03] px-3.5 py-1.5 text-sm font-semibold text-[#97E12B]">
              {pkg.days} {pkg.days === 1 ? "day" : "days"}
            </span>
          </div>
          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold leading-tight tracking-tight text-[#141E03] sm:text-6xl">
            {pkg.title}
          </h1>
          <p className="mt-4 max-w-2xl text-xl text-[#1B2E02]/85">{pkg.tagline}</p>
          <div className="mt-8 overflow-hidden rounded-3xl bg-[#2A3D07]">
            <img src={pkg.image} alt={pkg.imageAlt} className="aspect-[4/3] w-full object-cover sm:aspect-[21/9]" fetchPriority="high" />
          </div>
        </div>
      </section>

      <section className="bg-white pb-28 pt-8 sm:pb-24 sm:pt-12">
        <div className={`${styles.section.container} grid gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16`}>
          <div className="min-w-0 space-y-14">
            <div>
              <p className="max-w-[62ch] text-lg leading-relaxed text-[#1B2E02]/90">{pkg.intro}</p>
              {pkg.highlights.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Destination highlights">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="rounded-full bg-[#F5FFEB] px-4 py-2 text-sm font-medium text-[#1B2E02] ring-1 ring-[#141E03]/10">
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-[#141E03] sm:text-3xl">{multiDay ? "Day-by-day itinerary" : "What to expect"}</h2>
              <div className="mt-5">
                <Accordion
                  items={pkg.itinerary.map((day, i) => ({
                    id: `day-${i}`,
                    title: day.title,
                    content: (
                      <ul className="space-y-2.5">
                        {day.items.map((item) => (
                          <li key={item} className="flex gap-3">
                            <Check className="mt-1 h-4 w-4 shrink-0 text-[#5A8E00]" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  }))}
                  defaultOpen={["day-0"]}
                />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-semibold text-[#141E03] sm:text-3xl">What's included</h2>
              <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {inclusions.map((item) => (
                  <li key={item} className="flex gap-3 text-[#1B2E02]/90">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#5A8E00]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-[#1B2E02]/80">
                Hotel accommodation and optional add-ons are not included. They are arranged and quoted separately, and
                we can help with both when you book.
              </p>
            </div>

            <NoticeList notices={notices} title="Booking notices" />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(20,30,3,0.08),0_20px_48px_-16px_rgba(20,30,3,0.28)] ring-1 ring-[#141E03]/10 sm:p-7">
              <h2 className="text-xl font-semibold text-[#141E03]">Estimate your trip</h2>
              <div className="mt-5">
                <Stepper id="calc-travellers" label="Travellers" hint="Adults and children both count." value={travellers} min={1} max={50} onChange={setTravellers} />
              </div>
              <div className="mt-6 border-t border-[#141E03]/10 pt-6">
                <PriceSummary days={pkg.days} travellers={travellers} rates={settings.rates} />
              </div>
              <Link
                to={bookPath}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#141E03] px-6 py-4 text-base font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
              >
                Book This Experience
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <p className="mt-3 text-center text-sm text-[#4A5A33]">This sends a request. You pay nothing now.</p>
            </div>
          </aside>
        </div>
      </section>

      {/* Phone: keep the booking action in reach while reading the itinerary */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#141E03]/15 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <p className="text-sm leading-tight text-[#4A5A33]">
            From
            <span className="block text-lg font-semibold tabular-nums text-[#141E03]">{formatNaira(perPerson)} pp</span>
          </p>
          <Link to={bookPath} className="rounded-full bg-[#141E03] px-6 py-3 text-sm font-semibold text-[#97E12B]">
            Book This Experience
          </Link>
        </div>
      </div>
    </BaseLayout>
  )
}
