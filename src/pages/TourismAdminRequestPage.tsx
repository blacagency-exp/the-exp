import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, Loader2 } from "lucide-react"
import { BaseLayout } from "../Components/layout/BaseLayout"
import { AdminLogin } from "../Components/Tourism/admin/AdminLogin"
import { StatusBadge } from "../Components/Tourism/admin/StatusBadge"
import {
  AuthError,
  getRequest,
  getSession,
  updateRequest,
  type AdminSession,
  type BookingRequest,
  type HistoryEntry,
} from "../Components/Tourism/admin/adminApi"
import { ACCOMMODATION_CATEGORIES, BOOKING_STATUSES, DEFAULT_ADD_ONS } from "../data/tourism"
import { usePageMeta } from "../hooks/usePageMeta"
import { styles } from "../constants/styles"
import { addDays, formatLongDate, formatNaira } from "../utils/tourismPricing"

// Starting points for the customer email. Placeholders in [square brackets] must be replaced before sending.
const TEMPLATES: Record<string, string> = {
  under_review: "We're reviewing your request and checking availability for your dates. We'll be in touch soon with the next step.",
  awaiting_customer_response: "We need a little more information to finalise your arrangements:\n\n[What we need from you]",
  quotation_sent:
    "Thank you for your booking request. Here is your final itinerary and quotation:\n\n[Itinerary and total]\n\nPlease reply to accept, or tell us what you would like to change. You will not be asked to pay until you have accepted.",
  awaiting_payment:
    "Thank you for accepting the quotation. To secure your booking, please make payment as follows:\n\n[Payment details]\n\nYour booking is confirmed once we have verified your payment.",
  confirmed: "We have verified your payment and your booking is confirmed. We look forward to hosting you.",
  cancelled: "As discussed, your booking request has been cancelled. If you would like to plan a different trip, just reply to this email.",
}

const input =
  "w-full rounded-xl border border-[#141E03]/25 bg-white px-4 py-3 text-base text-[#141E03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A8E00]"

const stamp = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })

function Row({ label, children }: { label: string; children: ReactNode }) {
  if (children === null || children === undefined || children === "") return null
  return (
    <div className="grid gap-1 px-5 py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-6">
      <dt className="text-sm font-medium text-[#4A5A33]">{label}</dt>
      <dd className="min-w-0 whitespace-pre-line break-words text-[#141E03]">{children}</dd>
    </div>
  )
}

export function TourismAdminRequestPage() {
  usePageMeta({ title: "Booking request | Experience Plateau", private: true })
  const { id = "" } = useParams()
  const [session, setSession] = useState<AdminSession | null>(getSession())
  const [notice, setNotice] = useState("")
  const [request, setRequest] = useState<BookingRequest | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [error, setError] = useState("")

  const [status, setStatus] = useState("")
  const [adminNotes, setAdminNotes] = useState("")
  const [historyNote, setHistoryNote] = useState("")
  const [notify, setNotify] = useState(false)
  const [message, setMessage] = useState("")
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<{ kind: "ok" | "warn" | "error"; text: string } | null>(null)

  const apply = (r: BookingRequest, h: HistoryEntry[]) => {
    setRequest(r)
    setHistory(h)
    setStatus(r.status)
    setAdminNotes(r.admin_notes || "")
  }

  const load = useCallback(async () => {
    setError("")
    try {
      const data = await getRequest(id)
      apply(data.request, data.history)
    } catch (err) {
      if (err instanceof AuthError) {
        setSession(null)
        setNotice(err.message)
      } else setError(err instanceof Error ? err.message : "Could not load this request.")
    }
  }, [id])

  useEffect(() => {
    if (session) load()
  }, [session, load])

  if (!session) {
    return (
      <BaseLayout>
        <div className={styles.section.container}>
          <AdminLogin notice={notice} onSignedIn={(s) => { setNotice(""); setSession(s) }} />
        </div>
      </BaseLayout>
    )
  }

  const back = (
    <Link to="/admin/tourism" className="inline-flex items-center gap-2 text-sm font-medium text-[#3F6600] hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />All requests
    </Link>
  )

  if (error || !request) {
    return (
      <BaseLayout>
        <div className={`${styles.section.container} py-14`}>
          {back}
          {error ? <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-800 ring-1 ring-red-200">{error}</p> : <p className="mt-8 flex items-center gap-2 text-[#4A5A33]" role="status"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />Loading…</p>}
        </div>
      </BaseLayout>
    )
  }

  const statusChanged = status !== request.status
  const addOnLabel = (key: string) => DEFAULT_ADD_ONS.find((a) => a.key === key)?.label || key
  const category = ACCOMMODATION_CATEGORIES.find((c) => c.value === request.accommodation_category)?.label

  const toggleNotify = (on: boolean) => {
    setNotify(on)
    if (on && !message.trim()) setMessage(TEMPLATES[status] || "")
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setResult(null)
    if (notify && /\[[^\]]+\]/.test(message)) {
      setResult({ kind: "error", text: "Replace the [bracketed] text in the message before sending it to the customer." })
      return
    }
    if (notify && !message.trim()) {
      setResult({ kind: "error", text: "Write the message to send, or untick “Email the customer”." })
      return
    }
    setSaving(true)
    try {
      const data = await updateRequest(request.id, {
        status: statusChanged ? status : undefined,
        adminNotes,
        note: statusChanged ? historyNote : undefined,
        notifyCustomer: notify,
        customerMessage: notify ? message : undefined,
      })
      apply(data.request, data.history)
      setHistoryNote("")
      if (data.emailRequested && !data.emailed) {
        setResult({ kind: "warn", text: "Saved, but the email to the customer did not send. Send it from your inbox instead." })
      } else {
        setResult({ kind: "ok", text: data.emailed ? "Saved and emailed to the customer." : "Saved." })
        setNotify(false)
        setMessage("")
      }
    } catch (err) {
      if (err instanceof AuthError) {
        setSession(null)
        setNotice(err.message)
      } else setResult({ kind: "error", text: err instanceof Error ? err.message : "Could not save." })
    } finally {
      setSaving(false)
    }
  }

  return (
    <BaseLayout>
      <section className="bg-white py-10 sm:py-14">
        <div className={styles.section.container}>
          {back}
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <h1 className="text-3xl font-semibold tabular-nums text-[#141E03] sm:text-4xl">{request.reference}</h1>
            <StatusBadge status={request.status} />
          </div>
          <p className="mt-1 text-[#4A5A33]">Received {stamp(request.created_at)}</p>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_26rem]">
            <div className="min-w-0 space-y-8">
              <div>
                <h2 className="text-xl font-semibold text-[#141E03]">Trip</h2>
                <dl className="mt-3 divide-y divide-[#141E03]/10 rounded-2xl bg-white ring-1 ring-[#141E03]/10">
                  <Row label="Package">{request.package_title} ({request.package_days} {request.package_days === 1 ? "day" : "days"})</Row>
                  <Row label="Dates">{formatLongDate(request.start_date)} to {formatLongDate(addDays(request.start_date.slice(0, 10), request.package_days - 1))}</Row>
                  <Row label="Travellers">{request.adults} adult{request.adults === 1 ? "" : "s"}{request.children ? `, ${request.children} child${request.children === 1 ? "" : "ren"}` : ""}</Row>
                  <Row label="Estimate"><span className="tabular-nums">{formatNaira(request.estimated_amount)}</span> ({request.rate_applied === "solo" ? "solo rate" : "group rate"}; excludes hotel and add-ons)</Row>
                  <Row label="Add-ons">{request.add_ons.length ? request.add_ons.map(addOnLabel).join("\n") : "None selected"}</Row>
                  <Row label="Accommodation help">
                    {request.accommodation_needed
                      ? [category, request.accommodation_room_type, request.accommodation_rooms ? `${request.accommodation_rooms} room(s)` : null, request.accommodation_notes].filter(Boolean).join(" · ")
                      : "Not requested"}
                  </Row>
                  <Row label="Special requests">{request.special_requests}</Row>
                  <Row label="Dietary requirements">{request.dietary_requirements}</Row>
                  <Row label="Other information">{request.other_info}</Row>
                </dl>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-[#141E03]">Guest</h2>
                <dl className="mt-3 divide-y divide-[#141E03]/10 rounded-2xl bg-white ring-1 ring-[#141E03]/10">
                  <Row label="Name">{request.full_name}</Row>
                  <Row label="Email"><a className="text-[#3F6600] underline underline-offset-2" href={`mailto:${request.email}`}>{request.email}</a></Row>
                  <Row label="Phone"><a className="text-[#3F6600] underline underline-offset-2" href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}>{request.phone}</a></Row>
                  <Row label="Country">{request.country}</Row>
                </dl>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-[#141E03]">History</h2>
                <ol className="mt-3 space-y-3">
                  {history.map((h) => (
                    <li key={h.id} className="rounded-2xl bg-[#F5FFEB] px-5 py-3.5 text-sm">
                      <p className="text-[#141E03]">
                        {h.from_status ? <>{BOOKING_STATUSES[h.from_status] || h.from_status} → <strong>{BOOKING_STATUSES[h.to_status] || h.to_status}</strong></> : <strong>{BOOKING_STATUSES[h.to_status] || h.to_status}</strong>}
                      </p>
                      <p className="text-[#4A5A33]">{stamp(h.created_at)} · {h.changed_by}</p>
                      {h.note && <p className="mt-1 whitespace-pre-line text-[#1B2E02]">{h.note}</p>}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <form onSubmit={save} className="h-fit space-y-5 rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(20,30,3,0.08),0_20px_48px_-16px_rgba(20,30,3,0.28)] ring-1 ring-[#141E03]/10 lg:sticky lg:top-28">
              <h2 className="text-xl font-semibold text-[#141E03]">Update this request</h2>
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-[#1B2E02]">Status</label>
                <select id="status" value={status} onChange={(e) => { setStatus(e.target.value); if (notify) setMessage(TEMPLATES[e.target.value] || "") }} className={`${input} mt-1.5`}>
                  {Object.entries(BOOKING_STATUSES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                {status === "confirmed" && statusChanged && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-sm text-amber-950 ring-1 ring-amber-200">Only confirm once payment has been verified and arrangements are agreed.</p>
                )}
              </div>
              {statusChanged && (
                <div>
                  <label htmlFor="history-note" className="block text-sm font-medium text-[#1B2E02]">Note for the history <span className="font-normal text-[#4A5A33]">(optional)</span></label>
                  <input id="history-note" type="text" maxLength={1000} value={historyNote} onChange={(e) => setHistoryNote(e.target.value)} className={`${input} mt-1.5`} placeholder="e.g. Transfer of ₦950,000 received" />
                </div>
              )}
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-[#1B2E02]">Internal notes <span className="font-normal text-[#4A5A33]">(never shown to the guest)</span></label>
                <textarea id="notes" rows={5} maxLength={5000} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} className={`${input} mt-1.5`} />
              </div>
              <div className="rounded-2xl bg-[#F5FFEB] p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" checked={notify} onChange={(e) => toggleNotify(e.target.checked)} className="mt-1 h-5 w-5 accent-[#3F6600]" />
                  <span className="font-medium text-[#141E03]">Email the customer about this update</span>
                </label>
                {notify && (
                  <div className="mt-3">
                    <label htmlFor="message" className="block text-sm font-medium text-[#1B2E02]">Message to {request.full_name.split(" ")[0]}</label>
                    <textarea id="message" rows={8} maxLength={5000} value={message} onChange={(e) => setMessage(e.target.value)} className={`${input} mt-1.5`} />
                    <p className="mt-1 text-xs text-[#4A5A33]">Sent from bookings@experienceplateau.com to {request.email}, with their reference and trip details.</p>
                  </div>
                )}
              </div>
              {result && (
                <p role={result.kind === "ok" ? "status" : "alert"} className={`rounded-xl p-3 text-sm ring-1 ${result.kind === "ok" ? "bg-[#F5FFEB] text-[#1B2E02] ring-[#5A8E00]/40" : result.kind === "warn" ? "bg-amber-50 text-amber-950 ring-amber-200" : "bg-red-50 text-red-800 ring-red-200"}`}>{result.text}</p>
              )}
              <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141E03] px-6 py-3.5 font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]">
                {saving ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />Saving…</> : notify ? "Save and email customer" : "Save changes"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </BaseLayout>
  )
}
