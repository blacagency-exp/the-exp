import { useCallback, useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { BaseLayout } from "../Components/layout/BaseLayout"
import { AdminLogin } from "../Components/Tourism/admin/AdminLogin"
import { StatusBadge } from "../Components/Tourism/admin/StatusBadge"
import { AuthError, clearSession, getSession, listRequests, type AdminSession, type BookingRequest } from "../Components/Tourism/admin/adminApi"
import { BOOKING_STATUSES } from "../data/tourism"
import { usePageMeta } from "../hooks/usePageMeta"
import { styles } from "../constants/styles"
import { formatNaira } from "../utils/tourismPricing"

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })

export function TourismAdminPage() {
  usePageMeta({ title: "Tourism bookings | Experience Plateau", private: true })
  const [session, setSession] = useState<AdminSession | null>(getSession())
  const [notice, setNotice] = useState("")
  const [requests, setRequests] = useState<BookingRequest[] | null>(null)
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState("")

  const load = useCallback(async () => {
    setError("")
    try {
      setRequests((await listRequests()).requests)
    } catch (err) {
      if (err instanceof AuthError) {
        setSession(null)
        setNotice(err.message)
      } else setError(err instanceof Error ? err.message : "Could not load requests.")
    }
  }, [])

  useEffect(() => {
    if (session) load()
  }, [session, load])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (requests || []).filter(
      (r) =>
        (!status || r.status === status) &&
        (!q || [r.reference, r.full_name, r.email, r.phone, r.package_title, r.country].some((v) => v?.toLowerCase().includes(q))),
    )
  }, [requests, query, status])

  const counts = useMemo(() => {
    const c: Record<string, number> = {}
    for (const r of requests || []) c[r.status] = (c[r.status] || 0) + 1
    return c
  }, [requests])

  if (!session) {
    return (
      <BaseLayout>
        <div className={styles.section.container}>
          <AdminLogin notice={notice} onSignedIn={(s) => { setNotice(""); setSession(s) }} />
        </div>
      </BaseLayout>
    )
  }

  return (
    <BaseLayout>
      <section className="bg-white py-10 sm:py-14">
        <div className={styles.section.container}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-[#141E03] sm:text-4xl">Tourism booking requests</h1>
              <p className="mt-1 text-[#4A5A33]">Signed in as {session.email}</p>
            </div>
            <button type="button" onClick={() => { clearSession(); setSession(null); setRequests(null) }} className="rounded-full border border-[#141E03]/30 px-5 py-2.5 text-sm font-semibold text-[#141E03] hover:bg-[#F5FFEB]">
              Sign out
            </button>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <label htmlFor="admin-search" className="sr-only">Search requests</label>
              <input id="admin-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by reference, name, email, phone or package" className="w-full rounded-xl border border-[#141E03]/25 bg-white px-4 py-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5A8E00]" />
            </div>
            <div>
              <label htmlFor="admin-status" className="sr-only">Filter by status</label>
              <select id="admin-status" value={status} onChange={(e) => setStatus(e.target.value)} className="w-full rounded-xl border border-[#141E03]/25 bg-white px-4 py-3 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5A8E00] sm:w-64">
                <option value="">All statuses ({requests?.length ?? 0})</option>
                {Object.entries(BOOKING_STATUSES).map(([value, label]) => (
                  <option key={value} value={value}>{label} ({counts[value] || 0})</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-800 ring-1 ring-red-200">{error} <button type="button" className="underline" onClick={load}>Try again</button></p>}

          {requests === null && !error ? (
            <p className="mt-10 flex items-center gap-2 text-[#4A5A33]" role="status"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />Loading requests…</p>
          ) : visible.length === 0 && !error ? (
            <p className="mt-10 rounded-2xl bg-[#F5FFEB] p-8 text-center text-[#1B2E02]/80">
              {requests?.length ? "No requests match your search." : "No booking requests yet. New ones appear here as soon as they are sent."}
            </p>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl ring-1 ring-[#141E03]/10">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="bg-[#F5FFEB] text-[#4A5A33]">
                  <tr>
                    {["Reference", "Guest", "Package", "Start date", "Travellers", "Estimate", "Status", "Received"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#141E03]/10 bg-white">
                  {visible.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F5FFEB]/60">
                      <td className="px-4 py-3.5 font-semibold tabular-nums"><Link className="text-[#3F6600] underline underline-offset-2" to={`/admin/tourism/requests/${r.id}`}>{r.reference}</Link></td>
                      <td className="px-4 py-3.5"><span className="block font-medium text-[#141E03]">{r.full_name}</span><span className="text-[#4A5A33]">{r.email}</span></td>
                      <td className="px-4 py-3.5">{r.package_title}</td>
                      <td className="px-4 py-3.5 tabular-nums">{shortDate(r.start_date)}</td>
                      <td className="px-4 py-3.5 tabular-nums">{r.travellers}</td>
                      <td className="px-4 py-3.5 tabular-nums">{formatNaira(r.estimated_amount)}</td>
                      <td className="px-4 py-3.5"><StatusBadge status={r.status} /></td>
                      <td className="px-4 py-3.5 tabular-nums text-[#4A5A33]">{shortDate(r.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </BaseLayout>
  )
}
