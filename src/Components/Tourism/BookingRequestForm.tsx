import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import axios from "axios"
import { track } from "@vercel/analytics"
import { Loader2, Pencil } from "lucide-react"
import { API_URL } from "../../config/api"
import {
  ACCOMMODATION_CATEGORIES,
  type AddOn,
  type TourPackage,
} from "../../data/tourism"
import {
  addDays,
  formatLongDate,
  formatNaira,
  isValidIsoDate,
  todayInLagos,
  calculateEstimate,
  type TourismRates,
} from "../../utils/tourismPricing"
import { NoticeList } from "./LandingSections"
import { PriceSummary } from "./PriceCalculator"
import { Stepper } from "./Stepper"

export interface FormState {
  packageSlug: string
  startDate: string
  adults: number
  children: number
  fullName: string
  email: string
  phone: string
  country: string
  addOns: string[]
  accommodationNeeded: boolean
  accommodationCategory: string
  accommodationRoomType: string
  accommodationRooms: number
  accommodationNotes: string
  specialRequests: string
  dietaryRequirements: string
  otherInfo: string
  website: string // honeypot: real visitors never see this
}

type Errors = Partial<Record<keyof FormState, string>>

const MAX_TRAVELLERS = 50
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[0-9+()\-.\s]{7,25}$/

function validate(form: FormState): Errors {
  const e: Errors = {}
  if (form.fullName.trim().length < 2) e.fullName = "Enter your full name."
  if (!EMAIL_RE.test(form.email.trim())) e.email = "Enter a valid email address."
  if (!PHONE_RE.test(form.phone.trim())) e.phone = "Enter a valid phone number, including the country code if outside Nigeria."
  if (form.country.trim().length < 2) e.country = "Enter your country of residence."
  if (!form.packageSlug) e.packageSlug = "Choose a tour package."
  if (!isValidIsoDate(form.startDate)) e.startDate = "Choose your preferred start date."
  else if (form.startDate < todayInLagos()) e.startDate = "The start date cannot be in the past."
  if (form.adults < 1) e.adults = "At least one adult traveller is required."
  if (form.adults + form.children > MAX_TRAVELLERS) e.adults = `For groups above ${MAX_TRAVELLERS} travellers, please contact us directly.`
  if (form.accommodationNeeded) {
    if (!form.accommodationCategory) e.accommodationCategory = "Choose a hotel category."
    if (form.accommodationRooms < 1) e.accommodationRooms = "Enter the number of rooms."
  }
  return e
}

const input =
  "w-full rounded-xl border border-[#141E03]/25 bg-white px-4 py-3 text-base text-[#141E03] placeholder:text-[#4A5A33]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A8E00] aria-[invalid=true]:border-red-700"

function Field({ id, label, hint, error, optional, children }: { id: string; label: string; hint?: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-[#1B2E02]">
        {label}
        {optional && <span className="font-normal text-[#4A5A33]"> (optional)</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1 text-xs text-[#4A5A33]">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-0 p-0">
      <legend className="text-2xl font-semibold text-[#141E03]">{title}</legend>
      {description && <p className="mt-1 max-w-[60ch] text-[#1B2E02]/75">{description}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </fieldset>
  )
}

interface Props {
  packages: TourPackage[]
  rates: TourismRates
  addOns: AddOn[]
  notices: string[]
  initialPackage?: string
  initialAdults?: number
}

function Summary({ form, pkg, rates }: { form: FormState; pkg?: TourPackage; rates: TourismRates }) {
  const travellers = form.adults + form.children
  return (
    <div className="rounded-3xl bg-[#141E03] p-6 text-white sm:p-7">
      <h2 className="text-xl font-semibold">Your trip so far</h2>
      {pkg ? (
        <>
          <p className="mt-4 text-lg font-semibold text-[#97E12B]">{pkg.title}</p>
          <dl className="mt-3 space-y-1.5 text-sm text-white/85">
            <div className="flex justify-between gap-4"><dt>Length</dt><dd className="tabular-nums">{pkg.days} {pkg.days === 1 ? "day" : "days"}</dd></div>
            <div className="flex justify-between gap-4"><dt>Travellers</dt><dd className="tabular-nums">{travellers}</dd></div>
            {isValidIsoDate(form.startDate) && (
              <div className="flex justify-between gap-4"><dt>Dates</dt><dd className="text-right">{formatLongDate(form.startDate).replace(/^\w+ /, "")} to {formatLongDate(addDays(form.startDate, pkg.days - 1)).replace(/^\w+ /, "")}</dd></div>
            )}
            <div className="flex justify-between gap-4"><dt>Add-ons</dt><dd>{form.addOns.length ? `${form.addOns.length} selected` : "None"}</dd></div>
            <div className="flex justify-between gap-4"><dt>Accommodation help</dt><dd>{form.accommodationNeeded ? "Requested" : "Not requested"}</dd></div>
          </dl>
          <div className="mt-5 border-t border-white/15 pt-5">
            <PriceSummary days={pkg.days} travellers={travellers} rates={rates} tone="dark" />
          </div>
        </>
      ) : (
        <p className="mt-3 text-white/80">Choose a tour package to see your estimate.</p>
      )}
      <p className="mt-5 rounded-xl bg-white/10 p-3 text-sm text-white/90">
        Sending this form creates a booking request only. You will not be asked to pay until we have sent your final itinerary and quotation.
      </p>
    </div>
  )
}

export function BookingRequestForm({ packages, rates, addOns, notices, initialPackage, initialAdults }: Props) {
  const navigate = useNavigate()
  const [step, setStep] = useState<"form" | "review">("form")
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const started = useRef(false)
  const topRef = useRef<HTMLDivElement>(null)

  const [form, setForm] = useState<FormState>({
    packageSlug: initialPackage || "",
    startDate: "",
    adults: Math.min(MAX_TRAVELLERS, Math.max(1, initialAdults || 1)),
    children: 0,
    fullName: "",
    email: "",
    phone: "",
    country: "",
    addOns: [],
    accommodationNeeded: false,
    accommodationCategory: "",
    accommodationRoomType: "",
    accommodationRooms: 1,
    accommodationNotes: "",
    specialRequests: "",
    dietaryRequirements: "",
    otherInfo: "",
    website: "",
  })

  // A package can arrive after the page loads (CMS-only packages); adopt it once it exists.
  useEffect(() => {
    if (initialPackage && packages.some((p) => p.slug === initialPackage)) {
      setForm((f) => (f.packageSlug ? f : { ...f, packageSlug: initialPackage }))
    }
  }, [initialPackage, packages])

  const pkg = useMemo(() => packages.find((p) => p.slug === form.packageSlug), [packages, form.packageSlug])

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    if (!started.current) {
      started.current = true
      track("tourism_booking_started", { package: form.packageSlug || "none" })
    }
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const toggleAddOn = (key: string) => {
    const selected = !form.addOns.includes(key)
    if (selected) track("tourism_addon_selected", { addOn: key })
    update("addOns", selected ? [...form.addOns, key] : form.addOns.filter((k) => k !== key))
  }

  const focusFirstError = (found: Errors) => {
    const first = (Object.keys(found) as Array<keyof FormState>).find((k) => found[k])
    if (!first) return
    // wait for the form to be on screen before focusing
    requestAnimationFrame(() => document.getElementById(`tb-${first}`)?.focus())
  }

  const goToReview = (e: FormEvent) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      focusFirstError(found)
      return
    }
    setStep("review")
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const submit = async () => {
    setSubmitting(true)
    setSubmitError("")
    try {
      const res = await axios.post(`${API_URL}/api/tourism/booking-requests`, {
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        country: form.country.trim(),
        accommodationRooms: form.accommodationNeeded ? form.accommodationRooms : undefined,
      })
      track("tourism_booking_submitted", { package: form.packageSlug, travellers: form.adults + form.children })
      const travellers = form.adults + form.children
      navigate(`/tourism/request-received?ref=${encodeURIComponent(res.data.reference)}`, {
        replace: true,
        state: {
          reference: res.data.reference,
          name: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          packageTitle: pkg?.title,
          startDate: form.startDate,
          endDate: res.data.endDate,
          travellers,
          estimatedAmount: res.data.estimatedAmount,
        },
      })
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 400 && error.response.data?.errors) {
        const serverErrors = error.response.data.errors as Errors
        setErrors(serverErrors)
        setStep("form")
        setSubmitError("Some details need another look. They're marked below.")
        focusFirstError(serverErrors)
      } else if (axios.isAxiosError(error) && error.response?.status === 429) {
        setSubmitError(error.response.data?.message || "Too many requests. Please wait a few minutes and try again.")
      } else {
        setSubmitError("We couldn't send your request. Check your connection and try again. If it keeps failing, email bookings@experienceplateau.com.")
      }
      setSubmitting(false)
    }
  }

  const travellers = form.adults + form.children
  const minDate = todayInLagos()
  const endDate = pkg && isValidIsoDate(form.startDate) ? addDays(form.startDate, pkg.days - 1) : ""
  const err = (k: keyof FormState) => errors[k]
  const describe = (k: keyof FormState) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `tb-${k}-error` : undefined })

  /* ---------------- review step ---------------- */
  if (step === "review" && pkg) {
    const total = calculateEstimate(pkg.days, travellers, rates).total
    const rows: Array<[string, ReactNode]> = [
      ["Package", `${pkg.title} (${pkg.days} ${pkg.days === 1 ? "day" : "days"})`],
      ["Dates", `${formatLongDate(form.startDate)} to ${formatLongDate(endDate)}`],
      ["Travellers", `${form.adults} adult${form.adults === 1 ? "" : "s"}${form.children ? `, ${form.children} child${form.children === 1 ? "" : "ren"}` : ""}`],
      ["Estimated package price", <span key="p" className="font-semibold tabular-nums">{formatNaira(total)}</span>],
      ["Name", form.fullName.trim()],
      ["Email", form.email.trim()],
      ["Phone", form.phone.trim()],
      ["Country of residence", form.country.trim()],
      ["Add-ons", form.addOns.length ? form.addOns.map((k) => addOns.find((a) => a.key === k)?.label || k).join(", ") : "None selected"],
      [
        "Accommodation help",
        form.accommodationNeeded
          ? [
              ACCOMMODATION_CATEGORIES.find((c) => c.value === form.accommodationCategory)?.label,
              form.accommodationRoomType.trim() || null,
              `${form.accommodationRooms} room${form.accommodationRooms === 1 ? "" : "s"}`,
              form.accommodationNotes.trim() || null,
            ].filter(Boolean).join(" · ")
          : "Not requested",
      ],
      ["Special requests", form.specialRequests.trim() || "None"],
      ["Dietary requirements", form.dietaryRequirements.trim() || "None"],
      ["Other information", form.otherInfo.trim() || "None"],
    ]
    return (
      <div ref={topRef} className="max-w-3xl scroll-mt-28">
        <h2 className="text-3xl font-semibold text-[#141E03]">Review your request</h2>
        <p className="mt-2 max-w-[60ch] text-[#1B2E02]/80">Check everything below. When you send it, our team reviews your request and comes back to you with a final itinerary and quotation.</p>
        <dl className="mt-8 divide-y divide-[#141E03]/10 rounded-2xl bg-white ring-1 ring-[#141E03]/10">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 px-5 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
              <dt className="text-sm font-medium text-[#4A5A33]">{label}</dt>
              <dd className="min-w-0 whitespace-pre-line break-words text-[#141E03]">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-[#4A5A33]">The price shown covers the experience package only. Hotel accommodation and add-ons are quoted separately, and the final quotation may vary.</p>

        <div className="mt-8">
          <NoticeList notices={notices} title="Booking notices" />
        </div>

        {submitError && (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-800 ring-1 ring-red-200">{submitError}</p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setStep("form")}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#141E03]/30 px-7 py-3.5 font-semibold text-[#141E03] transition-colors hover:bg-[#F5FFEB] disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit my details
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#141E03] px-7 py-3.5 font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] disabled:cursor-wait disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]"
          >
            {submitting ? (<><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />Sending your request…</>) : "Send booking request"}
          </button>
        </div>
        <p className="mt-3 text-sm text-[#4A5A33]">No payment is taken at this stage.</p>
      </div>
    )
  }

  /* ---------------- form step ---------------- */
  return (
    <div ref={topRef} className="grid scroll-mt-28 gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
    <form onSubmit={goToReview} noValidate className="min-w-0 space-y-14">
      {submitError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800 ring-1 ring-red-200">{submitError}</p>}

      <Section title="Your trip" description="Pick an experience and when you would like to start. We confirm dates and availability with you before anything is final.">
        <Field id="tb-packageSlug" label="Tour package" error={err("packageSlug")}>
          <select id="tb-packageSlug" value={form.packageSlug} onChange={(e) => update("packageSlug", e.target.value)} className={input} {...describe("packageSlug")}>
            <option value="">Choose a package</option>
            {packages.map((p) => (
              <option key={p.slug} value={p.slug}>{p.title} · {p.days} {p.days === 1 ? "day" : "days"}</option>
            ))}
          </select>
          {pkg && (
            <p className="mt-2 text-sm text-[#4A5A33]">
              {pkg.tagline} <Link to={`/tourism/packages/${pkg.slug}`} target="_blank" className="font-medium text-[#3F6600] underline underline-offset-2">See the itinerary</Link>
            </p>
          )}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="tb-startDate" label="Preferred start date" error={err("startDate")}>
            <input id="tb-startDate" type="date" min={minDate} value={form.startDate} onChange={(e) => update("startDate", e.target.value)} className={input} {...describe("startDate")} />
          </Field>
          <div>
            <p className="text-sm font-medium text-[#1B2E02]">End date</p>
            <p className="mt-1.5 flex min-h-[3.125rem] items-center rounded-xl bg-[#F5FFEB] px-4 py-3 text-[#1B2E02]">
              {endDate ? formatLongDate(endDate) : pkg ? "Appears when you choose a start date" : "Choose a package and start date"}
            </p>
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <Stepper id="tb-adults" label="Adults" hint="Aged 18 and over" value={form.adults} min={1} max={MAX_TRAVELLERS} onChange={(n) => update("adults", n)} error={err("adults")} />
          <Stepper id="tb-children" label="Children" hint="Under 18. Priced as travellers, so tell us their ages below." value={form.children} min={0} max={MAX_TRAVELLERS} onChange={(n) => update("children", n)} error={err("children")} />
        </div>
        <Field id="tb-specialRequests" label="Travel arrangements or special requests" optional error={err("specialRequests")}>
          <textarea id="tb-specialRequests" rows={3} maxLength={2000} value={form.specialRequests} onChange={(e) => update("specialRequests", e.target.value)} className={input} placeholder="Arrival time, children's ages, accessibility needs, places you most want to see…" {...describe("specialRequests")} />
        </Field>
      </Section>

      <Section title="Optional experiences" description="Add anything you would like. These are quoted separately, so ticking a box doesn't change the estimate.">
        <ul className="grid gap-3 sm:grid-cols-2">
          {addOns.map((addOn) => {
            const checked = form.addOns.includes(addOn.key)
            return (
              <li key={addOn.key}>
                <label className={`flex h-full cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#5A8E00] ${checked ? "bg-[#F5FFEB] ring-2 ring-[#5A8E00]" : "bg-white ring-[#141E03]/15 hover:bg-[#F5FFEB]/60"}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggleAddOn(addOn.key)} className="mt-1 h-5 w-5 shrink-0 accent-[#3F6600]" />
                  <span>
                    <span className="block font-medium text-[#141E03]">{addOn.label}</span>
                    <span className="mt-0.5 block text-sm text-[#4A5A33]">{addOn.description}</span>
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section title="Accommodation" description="Hotels are not part of the package price. We can help you choose and book one.">
        <div role="radiogroup" aria-label="Do you want help with accommodation?" className="grid gap-3 sm:grid-cols-2">
          {[
            { value: false, title: "No, I'll arrange my own", body: "We'll plan the tour around where you're staying." },
            { value: true, title: "Yes, please help me", body: "Recommendations, reservations and coordination, based on availability and budget." },
          ].map((option) => (
            <label key={String(option.value)} className={`flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#5A8E00] ${form.accommodationNeeded === option.value ? "bg-[#F5FFEB] ring-2 ring-[#5A8E00]" : "bg-white ring-[#141E03]/15 hover:bg-[#F5FFEB]/60"}`}>
              <input type="radio" name="accommodation" checked={form.accommodationNeeded === option.value} onChange={() => update("accommodationNeeded", option.value)} className="mt-1 h-5 w-5 shrink-0 accent-[#3F6600]" />
              <span>
                <span className="block font-medium text-[#141E03]">{option.title}</span>
                <span className="mt-0.5 block text-sm text-[#4A5A33]">{option.body}</span>
              </span>
            </label>
          ))}
        </div>
        {form.accommodationNeeded && (
          <div className="space-y-5 rounded-2xl bg-[#F5FFEB] p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="tb-accommodationCategory" label="Hotel category or comfort level" error={err("accommodationCategory")}>
                <select id="tb-accommodationCategory" value={form.accommodationCategory} onChange={(e) => update("accommodationCategory", e.target.value)} className={input} {...describe("accommodationCategory")}>
                  <option value="">Choose one</option>
                  {ACCOMMODATION_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </Field>
              <Field id="tb-accommodationRoomType" label="Room type" optional error={err("accommodationRoomType")}>
                <input id="tb-accommodationRoomType" type="text" maxLength={80} value={form.accommodationRoomType} onChange={(e) => update("accommodationRoomType", e.target.value)} className={input} placeholder="Double, twin, suite…" {...describe("accommodationRoomType")} />
              </Field>
            </div>
            <Stepper id="tb-accommodationRooms" label="Number of rooms" value={form.accommodationRooms} min={1} max={25} onChange={(n) => update("accommodationRooms", n)} error={err("accommodationRooms")} />
            <Field id="tb-accommodationNotes" label="Anything else about your stay" optional error={err("accommodationNotes")}>
              <textarea id="tb-accommodationNotes" rows={3} maxLength={1000} value={form.accommodationNotes} onChange={(e) => update("accommodationNotes", e.target.value)} className={input} placeholder="Preferred hotel, budget per night, location…" {...describe("accommodationNotes")} />
            </Field>
          </div>
        )}
      </Section>

      <Section title="About you" description="We use these details to reply to your request.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="tb-fullName" label="Full name" error={err("fullName")}>
            <input id="tb-fullName" type="text" autoComplete="name" value={form.fullName} onChange={(e) => update("fullName", e.target.value)} className={input} {...describe("fullName")} />
          </Field>
          <Field id="tb-country" label="Country of residence" error={err("country")}>
            <input id="tb-country" type="text" autoComplete="country-name" value={form.country} onChange={(e) => update("country", e.target.value)} className={input} {...describe("country")} />
          </Field>
          <Field id="tb-email" label="Email" error={err("email")}>
            <input id="tb-email" type="email" autoComplete="email" inputMode="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={input} {...describe("email")} />
          </Field>
          <Field id="tb-phone" label="Phone" hint="Include the country code if you're outside Nigeria." error={err("phone")}>
            <input id="tb-phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={input} {...describe("phone")} />
          </Field>
        </div>
      </Section>

      <Section title="Anything else we should know?">
        <Field id="tb-dietaryRequirements" label="Dietary requirements" optional error={err("dietaryRequirements")}>
          <textarea id="tb-dietaryRequirements" rows={2} maxLength={2000} value={form.dietaryRequirements} onChange={(e) => update("dietaryRequirements", e.target.value)} className={input} placeholder="Allergies, vegetarian, halal…" {...describe("dietaryRequirements")} />
        </Field>
        <Field id="tb-otherInfo" label="Other information" optional error={err("otherInfo")}>
          <textarea id="tb-otherInfo" rows={3} maxLength={2000} value={form.otherInfo} onChange={(e) => update("otherInfo", e.target.value)} className={input} placeholder="Occasion, group details, anything that helps us plan." {...describe("otherInfo")} />
        </Field>
      </Section>

      {/* Honeypot. Off-screen, skipped by keyboards and screen readers. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} />
        </label>
      </div>

      <div className="lg:hidden"><Summary form={form} pkg={pkg} rates={rates} /></div>

      <div>
        <button type="submit" className="inline-flex w-full items-center justify-center rounded-full bg-[#141E03] px-8 py-4 text-base font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00] sm:w-auto">
          Review my request
        </button>
        <p className="mt-3 text-sm text-[#4A5A33]">You'll see a summary first. Nothing is sent, and no payment taken, until you confirm.</p>
      </div>
    </form>
    <aside className="hidden lg:block">
      <div className="sticky top-28 space-y-6">
        <Summary form={form} pkg={pkg} rates={rates} />
        <NoticeList notices={notices.slice(0, 4)} />
      </div>
    </aside>
    </div>
  )
}
