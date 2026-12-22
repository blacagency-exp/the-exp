import { useState } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import { Check, Copy } from "lucide-react"
import { BaseLayout } from "../Components/layout/BaseLayout"
import { styles } from "../constants/styles"
import { SUCCESS_MESSAGE } from "../data/tourism"
import { usePageMeta } from "../hooks/usePageMeta"
import { formatLongDate, formatNaira } from "../utils/tourismPricing"

interface SuccessState {
  reference?: string
  name?: string
  email?: string
  packageTitle?: string
  startDate?: string
  endDate?: string
  travellers?: number
  estimatedAmount?: number
}

const REFERENCE_RE = /^EP-[A-Z0-9]{4,10}$/

export function TourismSuccessPage() {
  const location = useLocation()
  const [params] = useSearchParams()
  const state = (location.state || {}) as SuccessState
  const candidate = state.reference || params.get("ref") || ""
  const reference = REFERENCE_RE.test(candidate) ? candidate : ""
  const [copied, setCopied] = useState(false)
  usePageMeta({ title: "Booking request received | Experience Plateau" })

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      /* clipboard can be blocked; the reference is on screen anyway */
    }
  }

  if (!reference) {
    return (
      <BaseLayout>
        <section className="bg-white py-28">
          <div className={`${styles.section.container} max-w-xl text-center`}>
            <h1 className="text-3xl font-semibold text-[#141E03]">There's no booking request to show</h1>
            <p className="mt-3 text-[#1B2E02]/80">If you've just sent one, check your email for your reference. Otherwise you can start a new request.</p>
            <Link to="/tourism/book" className="mt-8 inline-flex rounded-full bg-[#141E03] px-7 py-3.5 font-semibold text-[#97E12B]">Request a booking</Link>
          </div>
        </section>
      </BaseLayout>
    )
  }

  const steps = [
    "We review your request and check availability for your dates.",
    "We send your final itinerary and quotation.",
    "You accept the quotation and make payment as we direct. You pay nothing before then.",
    "We verify payment and confirm your booking.",
  ]

  return (
    <BaseLayout>
      <section className="bg-[#F5FFEB] py-14 sm:py-20">
        <div className={`${styles.section.container} max-w-3xl`}>
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#141E03] text-[#97E12B]" aria-hidden="true">
            <Check className="h-7 w-7" />
          </div>
          <h1 className="mt-6 text-balance text-4xl font-semibold tracking-tight text-[#141E03] sm:text-5xl">
            {state.name ? `Thank you, ${state.name.split(" ")[0]}. ` : ""}Your request is in.
          </h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-[#1B2E02]/90">{SUCCESS_MESSAGE}</p>

          <div className="mt-8 flex flex-wrap items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-[#141E03]/10">
            <div>
              <p className="text-sm text-[#4A5A33]">Your booking reference</p>
              <p className="text-3xl font-semibold tracking-wider tabular-nums text-[#141E03]" data-testid="booking-reference">{reference}</p>
            </div>
            <button
              type="button"
              onClick={copy}
              className="ml-auto inline-flex items-center gap-2 rounded-full border border-[#141E03]/30 px-5 py-2.5 text-sm font-semibold text-[#141E03] transition-colors hover:bg-[#F5FFEB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              {copied ? "Copied" : "Copy"}
            </button>
            <span className="sr-only" role="status">{copied ? "Reference copied" : ""}</span>
          </div>

          {state.packageTitle && (
            <dl className="mt-6 divide-y divide-[#141E03]/10 rounded-2xl bg-white ring-1 ring-[#141E03]/10">
              {[
                ["Package", state.packageTitle],
                state.startDate && state.endDate ? ["Dates", `${formatLongDate(state.startDate)} to ${formatLongDate(state.endDate)}`] : null,
                state.travellers ? ["Travellers", String(state.travellers)] : null,
                state.estimatedAmount ? ["Estimated package price", formatNaira(state.estimatedAmount)] : null,
              ]
                .filter((row): row is string[] => Boolean(row))
                .map(([label, value]) => (
                  <div key={label} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                    <dt className="text-sm font-medium text-[#4A5A33]">{label}</dt>
                    <dd className="tabular-nums text-[#141E03]">{value}</dd>
                  </div>
                ))}
            </dl>
          )}
          {state.email && (
            <p className="mt-4 text-[#1B2E02]/85">A confirmation is on its way to <strong>{state.email}</strong>. If it doesn't arrive in a few minutes, check your spam folder.</p>
          )}

          <h2 className="mt-12 text-2xl font-semibold text-[#141E03]">What happens next</h2>
          <ol className="mt-5 space-y-4">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#141E03] text-sm font-semibold text-[#97E12B]" aria-hidden="true">{i + 1}</span>
                <span className="pt-0.5 text-[#1B2E02]/90">{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link to="/tourism" className="inline-flex items-center justify-center rounded-full bg-[#141E03] px-7 py-3.5 font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07]">Back to tour packages</Link>
          </div>
          <p className="mt-6 text-sm text-[#4A5A33]">Questions? Email <a className="underline underline-offset-2" href="mailto:bookings@experienceplateau.com">bookings@experienceplateau.com</a> and quote {reference}.</p>
        </div>
      </section>
    </BaseLayout>
  )
}
