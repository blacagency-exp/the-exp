import { useState, type FormEvent } from "react"
import { Loader2 } from "lucide-react"
import { login, type AdminSession } from "./adminApi"

const field =
  "mt-1.5 w-full rounded-xl border border-[#141E03]/25 bg-white px-4 py-3 text-base text-[#141E03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#5A8E00]"

export function AdminLogin({ onSignedIn, notice }: { onSignedIn: (session: AdminSession) => void; notice?: string }) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      onSignedIn(await login(email.trim(), password))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.")
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md py-16 sm:py-24">
      <h1 className="text-3xl font-semibold text-[#141E03]">Tourism bookings</h1>
      <p className="mt-2 text-[#1B2E02]/80">Sign in with your team account to review booking requests.</p>
      {notice && <p role="status" className="mt-6 rounded-xl bg-amber-50 p-3 text-amber-950 ring-1 ring-amber-200">{notice}</p>}
      <form onSubmit={submit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="admin-email" className="block text-sm font-medium text-[#1B2E02]">Email</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="admin-password" className="block text-sm font-medium text-[#1B2E02]">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141E03] px-6 py-3.5 font-semibold text-[#97E12B] transition-colors hover:bg-[#2A3D07] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A8E00]">
          {busy ? <><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />Signing in…</> : "Sign in"}
        </button>
      </form>
    </div>
  )
}
