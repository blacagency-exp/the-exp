import { BOOKING_STATUSES } from "../../../data/tourism"

const STYLES: Record<string, string> = {
  new_request: "bg-[#97E12B] text-[#141E03]",
  under_review: "bg-amber-100 text-amber-950",
  awaiting_customer_response: "bg-orange-100 text-orange-950",
  quotation_sent: "bg-sky-100 text-sky-950",
  awaiting_payment: "bg-violet-100 text-violet-950",
  confirmed: "bg-[#141E03] text-[#97E12B]",
  cancelled: "bg-stone-200 text-stone-800",
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${STYLES[status] || "bg-stone-200 text-stone-800"}`}>
      {BOOKING_STATUSES[status] || status}
    </span>
  )
}
