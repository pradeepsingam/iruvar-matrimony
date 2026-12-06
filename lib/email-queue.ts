import { createAdminClient } from "@/lib/supabase/admin"
import { getEnv } from "@/lib/env"
import { sendEmail } from "@/lib/email"
import { notificationEmail } from "@/lib/email-notifications"
import { scoreCandidate, toMatchCandidate } from "@/lib/matching"

type Job = { id: string; event_key: string; event_type: string; recipient_user_id: string | null; admin_recipient: boolean; payload: Record<string, any>; attempts: number }
const candidateColumns = "id,public_id,first_name,last_name,gender,date_of_birth,height_cm,marital_status,religion_id,community_id,current_country,current_district,current_city,profile_education(qualification_level),profile_employment(occupation),profile_photos(object_key,is_primary,visibility)"
const one = (value: any) => Array.isArray(value) ? value[0] : value
const retryMinutes = [1, 5, 15, 60, 180, 360]

export function isEligibleMatch(preferences: any, candidate: Parameters<typeof scoreCandidate>[1]) {
  const score = scoreCandidate(preferences, candidate)
  return score.hasPreferences && score.match_score >= 75
}

async function fanOutMatches(db: ReturnType<typeof createAdminClient>, profileId: string) {
  const { data: candidate, error } = await db.from("profiles").select(candidateColumns)
    .eq("id", profileId).eq("verification_status", "verified").eq("account_status", "active").eq("searchable", true).maybeSingle()
  if (error) throw error
  if (!candidate?.gender) return
  for (let offset = 0; ; offset += 500) {
    const { data: recipients, error: readError } = await db.from("profiles").select("id,owner_user_id,partner_preferences(*)")
      .neq("id", profileId).eq("verification_status", "verified").eq("account_status", "active").eq("searchable", true)
      .not("owner_user_id", "is", null).not("gender", "is", null).neq("gender", candidate.gender).order("id").range(offset, offset + 499)
    if (readError) throw readError
    const jobs = (recipients ?? []).filter(r => isEligibleMatch(one(r.partner_preferences), toMatchCandidate(candidate))).map(r => ({
      event_key: `match/${r.id}/${profileId}`, event_type: "new_match", recipient_user_id: r.owner_user_id,
      payload: { profile_id: profileId, public_id: candidate.public_id },
    }))
    if (jobs.length) {
      const { error: writeError } = await db.from("email_outbox").upsert(jobs, { onConflict: "event_key", ignoreDuplicates: true })
      if (writeError) throw writeError
    }
    if (!recipients || recipients.length < 500) break
  }
}

async function resolveRecipient(db: ReturnType<typeof createAdminClient>, job: Job) {
  if (job.admin_recipient) {
    const to = getEnv("ADMIN_NOTIFY_EMAIL")
    if (!to) throw new Error("Admin notification address is not configured")
    if (job.event_type === "admin_registration") {
      const { data, error } = await db.auth.admin.getUserById(job.payload.member_user_id)
      if (error) throw error
      if (!data.user?.email_confirmed_at || !data.user.email) return null
      job.payload.email = data.user.email
    }
    return to
  }
  if (!job.recipient_user_id) return null
  const { data, error } = await db.auth.admin.getUserById(job.recipient_user_id)
  if (error) {
    if (error.status === 404) return null
    throw error
  }
  if (!data.user?.email || !data.user.email_confirmed_at) return null
  job.payload.email = data.user.email
  // Never trust an editable contact_email field as a verified email destination.
  if (job.event_type !== "account_verified" && job.event_type !== "account_suspended") {
    const { data: profiles, error: profileError } = await db.from("profiles").select("id,account_status,verification_status,searchable")
      .eq("owner_user_id", job.recipient_user_id)
    if (profileError) throw profileError
    if (!(profiles ?? []).some(p => p.account_status === "active")) return null
    if (["new_match", "interest_received", "interest_status"].includes(job.event_type) &&
      !(profiles ?? []).some(p => p.account_status === "active" && p.verification_status === "verified" && p.searchable)) return null
  }
  if (["new_match", "interest_received", "interest_status"].includes(job.event_type)) {
    const { data: preferences, error: prefsError } = await db.from("member_notification_preferences")
      .select("match_emails,interest_emails").eq("user_id", job.recipient_user_id).maybeSingle()
    if (prefsError) throw prefsError
    if (job.event_type === "new_match" ? preferences?.match_emails === false : preferences?.interest_emails === false) return null
  }
  if (job.event_type === "new_match") {
    const { data: target, error: targetError } = await db.from("profiles").select("id")
      .eq("id", job.payload.profile_id).eq("verification_status", "verified").eq("account_status", "active").eq("searchable", true).maybeSingle()
    if (targetError) throw targetError
    if (!target) return null
  }
  return data.user.email
}

export async function processEmailQueue(limit = 6) {
  if (!getEnv("RESEND_API_KEY") || !getEnv("EMAIL_FROM")) throw new Error("Email delivery is not configured")
  const db = createAdminClient()
  const { data: jobs, error } = await db.rpc("claim_email_jobs", { p_limit: limit })
  if (error) throw error
  const result = { sent: 0, skipped: 0, failed: 0, processed: 0 }
  async function finish(job: Job, update: Record<string, unknown>) {
    const { error } = await db.from("email_outbox").update({ ...update, locked_at: null }).eq("id", job.id).eq("attempts", job.attempts).eq("status", "processing")
    if (error) throw error
  }
  async function deliver(job: Job) {
    try {
      if (job.event_type === "match_fanout") {
        await fanOutMatches(db, job.payload.profile_id)
        await finish(job, { status: "sent", sent_at: new Date().toISOString() })
        result.processed++; return
      }
      const to = await resolveRecipient(db, job)
      if (!to) { await finish(job, { status: "skipped" }); result.skipped++; return }
      const message = notificationEmail(job.event_type, job.payload)
      const send = await sendEmail({ ...message, to, type: job.event_type, relatedEntityId: job.id, idempotencyKey: `iruvar/${job.id}` })
      if (send.error) throw new Error(send.error)
      await finish(job, { status: "sent", sent_at: new Date().toISOString(), resend_message_id: send.id, last_error: null })
      result.sent++
    } catch {
      result.failed++
      // Constant retry identity; all automatic retries occur inside Resend's 24h window.
      await finish(job, { status: job.attempts >= 6 ? "failed" : "pending", last_error: "Notification delivery failed; check email provider and configuration", available_at: new Date(Date.now() + retryMinutes[Math.min(job.attempts - 1, 5)] * 60000).toISOString() })
    }
  }
  const rows = (jobs ?? []) as Job[]
  for (const [index, job] of rows.entries()) {
    if (index > 0) await new Promise(resolve => setTimeout(resolve, 600))
    await deliver(job)
  }
  return result
}
