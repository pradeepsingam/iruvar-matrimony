"use client"
import { useState } from "react"
import { saveEmailPreferences } from "@/actions/member/email-preferences"
import { Button } from "@/components/ui/button"

export function EmailPreferencesForm({ matchEmails, interestEmails }: { matchEmails: boolean; interestEmails: boolean }) {
  const [matches, setMatches] = useState(matchEmails)
  const [interests, setInterests] = useState(interestEmails)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  return <form id="email-notifications" className="space-y-5 border border-[var(--color-border)] rounded-lg p-6 bg-white" onSubmit={async e => {
    e.preventDefault(); setSaving(true); setMessage(""); setError("")
    try {
      const result = await saveEmailPreferences({ match_emails: matches, interest_emails: interests })
      if (result.error) setError(result.error); else setMessage("Email preferences saved.")
    } catch { setError("Could not save preferences. Please try again.") } finally { setSaving(false) }
  }}>
    <h2 className="text-xl font-serif text-[var(--color-primary)]">Email notifications</h2>
    <fieldset disabled={saving} className="space-y-4">
      <legend className="sr-only">Choose notification emails</legend>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={matches} onChange={e => setMatches(e.target.checked)} className="mt-1 accent-[var(--color-primary)]" /><span>New suggested matches<span className="block text-[var(--color-muted-text)] mt-1">Newly approved profiles matching your saved preferences.</span></span></label>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={interests} onChange={e => setInterests(e.target.checked)} className="mt-1 accent-[var(--color-primary)]" /><span>Interests and interest updates<span className="block text-[var(--color-muted-text)] mt-1">When a member expresses interest or the team updates an interest.</span></span></label>
      <Button type="submit">{saving ? "Saving…" : "Save email preferences"}</Button>
    </fieldset>
    <p className="text-xs text-[var(--color-muted-text)]">Verification, registration, profile review, and security emails remain enabled.</p>
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}{message && <p role="status" className="text-sm text-green-800">{message}</p>}
  </form>
}
