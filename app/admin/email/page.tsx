import { requirePagePermission } from "@/lib/permissions"
import { createAdminClient } from "@/lib/supabase/admin"
import { getEnv } from "@/lib/env"

export default async function EmailPage() {
  await requirePagePermission("email.manage")
  const { data: jobs, error } = await createAdminClient().from("email_outbox")
    .select("id,event_type,status,attempts,created_at,last_error").order("created_at", { ascending: false }).limit(50)
  return <div className="p-6 space-y-6">
    <h1 className="text-2xl font-serif text-[var(--color-primary)]">Email notifications</h1>
    <p className="text-sm">Sender: {getEnv("EMAIL_FROM") || "Not configured"}<br />Admin notices: {getEnv("ADMIN_NOTIFY_EMAIL") || "Not configured"}</p>
    {error ? <p role="status">Email notifications have not been activated.</p> : <div className="overflow-x-auto"><table className="w-full text-sm text-left"><caption className="sr-only">Latest 50 notification jobs</caption><thead><tr>{["Notification", "Status", "Attempts", "Created"].map(label => <th key={label} className="p-3 border-b">{label}</th>)}</tr></thead><tbody>{jobs?.map(job => <tr key={job.id}><td className="p-3 border-b">{job.event_type.replaceAll("_", " ")}</td><td className="p-3 border-b">{job.status}{job.last_error && <span className="block text-xs text-red-800">{job.last_error}</span>}</td><td className="p-3 border-b">{job.attempts}</td><td className="p-3 border-b">{new Date(job.created_at).toLocaleString("en-GB", { timeZone: "Asia/Colombo" })}</td></tr>)}</tbody></table>{jobs?.length === 0 && <p className="py-6">No notification emails have been queued yet.</p>}</div>}
  </div>
}
