import axios from "axios"
import { API_URL } from "../../../config/api"

const BASE = `${API_URL}/api/tourism/admin`
const KEY = "tourismAdminSession"

export interface AdminSession {
  token: string
  email: string
  expiresAt?: number
}

export interface BookingRequest {
  id: string
  reference: string
  status: string
  package_slug: string
  package_title: string
  package_days: number
  start_date: string
  end_date: string
  adults: number
  children: number
  travellers: number
  rate_applied: "solo" | "group"
  estimated_amount: number
  full_name: string
  email: string
  phone: string
  country: string
  add_ons: string[]
  accommodation_needed: boolean
  accommodation_category: string | null
  accommodation_room_type: string | null
  accommodation_rooms: number | null
  accommodation_notes: string | null
  special_requests: string | null
  dietary_requirements: string | null
  other_info: string | null
  admin_notes: string | null
  created_at: string
  updated_at: string
}

export interface HistoryEntry {
  id: string
  from_status: string | null
  to_status: string
  changed_by: string
  note: string | null
  created_at: string
}

export class AuthError extends Error {}

export function getSession(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AdminSession
    if (session.expiresAt && session.expiresAt * 1000 < Date.now()) {
      sessionStorage.removeItem(KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export const clearSession = () => sessionStorage.removeItem(KEY)

export async function login(email: string, password: string): Promise<AdminSession> {
  try {
    const res = await axios.post(`${BASE}/login`, { email, password })
    const session: AdminSession = { token: res.data.token, email: res.data.email, expiresAt: res.data.expiresAt }
    sessionStorage.setItem(KEY, JSON.stringify(session))
    return session
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data?.message || "Sign-in failed.")
    }
    throw new Error("We couldn't reach the server. Check your connection and try again.")
  }
}

async function call<T>(method: "get" | "patch", path: string, data?: unknown): Promise<T> {
  const session = getSession()
  if (!session) throw new AuthError("Sign in required.")
  try {
    const res = await axios.request<T>({ method, url: `${BASE}${path}`, data, headers: { Authorization: `Bearer ${session.token}` } })
    return res.data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearSession()
      throw new AuthError("Your session has ended. Sign in again.")
    }
    if (axios.isAxiosError(error) && error.response?.data?.message) throw new Error(error.response.data.message)
    throw new Error("We couldn't reach the server. Check your connection and try again.")
  }
}

export const listRequests = () => call<{ requests: BookingRequest[] }>("get", "/booking-requests")
export const getRequest = (id: string) =>
  call<{ request: BookingRequest; history: HistoryEntry[] }>("get", `/booking-requests/${encodeURIComponent(id)}`)
export const updateRequest = (
  id: string,
  body: { status?: string; adminNotes?: string; note?: string; notifyCustomer?: boolean; customerMessage?: string },
) =>
  call<{ request: BookingRequest; history: HistoryEntry[]; emailed: boolean; emailRequested: boolean }>(
    "patch",
    `/booking-requests/${encodeURIComponent(id)}`,
    body,
  )
