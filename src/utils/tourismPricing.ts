// Tourism package pricing (Experience Plateau PRD, section 4.1). The server applies the same rules
// and is the source of truth for what gets saved; this only drives what visitors see.
//
//   1 traveller     -> days x solo rate
//   2+ travellers   -> days x travellers x group rate (per person, per day)
//
// Accommodation and add-ons are never included.

export interface TourismRates {
  soloRatePerDay: number
  groupRatePerPersonPerDay: number
}

export const DEFAULT_RATES: TourismRates = {
  soloRatePerDay: 120000,
  groupRatePerPersonPerDay: 100000,
}

export interface Estimate {
  total: number
  rate: "solo" | "group"
  perPersonPerDay: number
}

export function calculateEstimate(days: number, travellers: number, rates: TourismRates = DEFAULT_RATES): Estimate {
  const d = Math.max(1, Math.floor(days))
  const t = Math.max(1, Math.floor(travellers))
  if (t === 1) return { total: d * rates.soloRatePerDay, rate: "solo", perPersonPerDay: rates.soloRatePerDay }
  return {
    total: d * t * rates.groupRatePerPersonPerDay,
    rate: "group",
    perPersonPerDay: rates.groupRatePerPersonPerDay,
  }
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString("en-US")}`
}

/** Today as YYYY-MM-DD in Lagos, so "earliest start date" matches where the team works. */
export function todayInLagos(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" })
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function formatLongDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}
