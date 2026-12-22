import { Link } from "react-router-dom"
import { ArrowRight, Check } from "lucide-react"
import { styles } from "../../constants/styles"
import {
  DEFAULT_DESTINATIONS,
  TOURISM_CULTURE_IMAGE,
  TOURISM_POLO_IMAGE,
  type AddOn,
  type Faq,
} from "../../data/tourism"
import { Accordion } from "./Accordion"
import { primaryButton } from "./TourismHero"

const container = styles.section.container

export function IntroSection() {
  const steps = [
    "Pick an experience and your preferred dates.",
    "Send a booking request. You pay nothing at this stage.",
    "We check arrangements and send your final itinerary and quotation.",
    "You accept, make payment, and we confirm your booking.",
  ]
  return (
    <section className="bg-white pb-16 sm:pb-24">
      <div className={container}>
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <h2 className="text-balance text-3xl font-semibold leading-[1.08] tracking-tight text-[#141E03] sm:text-5xl">
            Choose your experience. We take care of the adventure.
          </h2>
          <div className="space-y-4 text-lg leading-relaxed text-[#1B2E02]/85">
            <p className="max-w-[62ch]">
              Experience the beauty, culture, landscapes and hospitality of Plateau State through carefully curated tours
              designed to help you see more, explore more and create lasting memories.
            </p>
            <p className="max-w-[62ch]">
              Whether you are visiting Jos for a day, planning a weekend getaway or looking for a longer adventure, our
              guided experiences are tailored to your interests, pace and travel style.
            </p>
          </div>
        </div>

        <div className="mt-14 sm:mt-20">
          <h3 className="text-xl font-semibold text-[#141E03]">How booking works</h3>
          <ol className="relative mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, i) => (
              <li key={step} className="relative flex gap-4 lg:block">
                {i < steps.length - 1 && (
                  <span className="absolute -right-6 left-8 top-4 hidden h-px bg-[#141E03]/20 lg:block" aria-hidden="true" />
                )}
                <span
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#141E03] text-sm font-semibold text-[#97E12B] ring-8 ring-white"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="block pt-1 text-[#1B2E02]/90 lg:mt-4 lg:max-w-[26ch] lg:pt-0">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export function IncludedSection({ inclusions, exclusions }: { inclusions: string[]; exclusions: string[] }) {
  return (
    <section className="bg-[#141E03] py-16 text-white sm:py-24">
      <div className={`${container} grid gap-12 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-5xl">What your experience includes</h2>
          <ul className="mt-8 space-y-4">
            {inclusions.map((item) => (
              <li key={item} className="flex gap-3 text-lg leading-snug text-white/90">
                <Check className="mt-1 h-5 w-5 shrink-0 text-[#97E12B]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:pt-3">
          <h3 className="text-2xl font-semibold text-[#97E12B]">Accommodation is arranged separately</h3>
          <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-white/85">
            Choose the hotel, room category and comfort level that suit you without changing the core tourism experience.
            Experience Plateau can help with hotel recommendations, reservations and coordination, based on availability
            and budget.
          </p>
          <h3 className="mt-10 text-lg font-semibold text-white">Not included</h3>
          <ul className="mt-3 space-y-2">
            {exclusions.map((item) => (
              <li key={item} className="text-white/80">{item}</li>
            ))}
          </ul>
          <Link to="/tourism/book" className={`${primaryButton} mt-10`}>
            Plan Your Trip
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/** Photographed places form a mosaic that changes width row by row; a place without a photo becomes a colour band. */
const MOSAIC_SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"]

export function DestinationsSection() {
  const photographed = DEFAULT_DESTINATIONS.filter((d) => d.image)
  const bands = DEFAULT_DESTINATIONS.filter((d) => !d.image)
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className={container}>
        <div className="max-w-2xl">
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-[#141E03] sm:text-5xl">Discover Plateau</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#1B2E02]/80">
            Rock formations, waterfalls, markets and cultural communities. These are some of the places your itinerary
            can take you.
          </p>
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {photographed.map((place, i) => (
            <li
              key={place.name}
              className={`group relative isolate flex min-h-[20rem] overflow-hidden rounded-3xl bg-[#2A3D07] lg:min-h-[24rem] ${MOSAIC_SPANS[i] ?? "lg:col-span-4"}`}
            >
              <img
                src={place.image}
                alt={place.imageAlt || ""}
                loading="lazy"
                className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#141E03]/90 via-[#141E03]/25 to-transparent" />
              <div className="mt-auto p-6 text-white sm:p-7">
                <h3 className="text-2xl font-semibold tracking-tight">{place.name}</h3>
                <p className="mt-2 max-w-[44ch] text-[0.95rem] leading-relaxed text-white/90">{place.description}</p>
              </div>
            </li>
          ))}
          {bands.map((place) => (
            <li
              key={place.name}
              className="flex flex-col gap-1 rounded-3xl bg-[#97E12B] px-6 py-6 text-[#141E03] sm:col-span-2 sm:flex-row sm:items-baseline sm:gap-8 sm:px-8 lg:col-span-12"
            >
              <h3 className="shrink-0 text-2xl font-semibold tracking-tight">{place.name}</h3>
              <p className="max-w-[60ch] text-lg leading-snug text-[#1B2E02]">{place.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function AddOnsSection({ addOns }: { addOns: AddOn[] }) {
  return (
    <section className="bg-[#F5FFEB] py-16 sm:py-24">
      <div className={`${container} grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16`}>
        <div className="overflow-hidden rounded-3xl lg:sticky lg:top-28">
          <img src={TOURISM_POLO_IMAGE} alt="Polo players on horseback chasing the ball across a grass field" loading="lazy" className="aspect-[4/5] h-full w-full object-cover" />
        </div>
        <div>
          <h2 className="text-balance text-3xl font-semibold tracking-tight text-[#141E03] sm:text-5xl">Make it your own</h2>
          <p className="mt-4 text-lg leading-relaxed text-[#1B2E02]/80">
            Personalise your tour with extra experiences. These are quoted separately, so you only pay for what you add.
          </p>
          <ul className="mt-8 divide-y divide-[#141E03]/15 border-y border-[#141E03]/15">
            {addOns.map((addOn) => (
              <li key={addOn.key} className="py-4">
                <p className="font-semibold text-[#141E03]">{addOn.label}</p>
                <p className="mt-0.5 text-[#1B2E02]/75">{addOn.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
        <h2 className="text-balance text-3xl font-semibold tracking-tight text-[#141E03] sm:text-5xl">Frequently asked questions</h2>
        <Accordion
          items={faqs.map((faq, i) => ({
            id: `faq-${i}`,
            title: faq.question,
            content: <p className="max-w-[65ch] leading-relaxed">{faq.answer}</p>,
          }))}
          defaultOpen={["faq-0"]}
        />
      </div>
    </section>
  )
}

export function ClosingCta() {
  return (
    <section className="relative isolate overflow-hidden bg-[#141E03] py-24 text-white sm:py-32">
      <img src={TOURISM_CULTURE_IMAGE} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover saturate-[1.15]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#141E03]/75 via-[#141E03]/55 to-[#141E03]/80" />
      <div className={`${container} max-w-3xl text-center`}>
        <h2 className="text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">Plan Your Plateau Experience</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/90">
          Come for the views. Stay for the culture. Leave with stories worth sharing.
        </p>
        <Link to="/tourism/book" className={`${primaryButton} mt-9`}>
          Plan Your Trip
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

export function NoticeList({ notices, title = "Good to know" }: { notices: string[]; title?: string }) {
  if (notices.length === 0) return null
  return (
    <aside className="rounded-2xl bg-[#F5FFEB] p-6 ring-1 ring-[#141E03]/10">
      <h3 className="text-lg font-semibold text-[#141E03]">{title}</h3>
      <ul className="mt-3 space-y-2 text-[0.95rem] leading-relaxed text-[#1B2E02]/90">
        {notices.map((n) => (
          <li key={n} className="flex gap-2.5">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#5A8E00]" aria-hidden="true" />
            <span>{n}</span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
