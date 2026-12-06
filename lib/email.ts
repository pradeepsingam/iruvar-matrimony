import { createAdminClient } from "@/lib/supabase/admin"
import { getEnv } from "@/lib/env"

export interface EmailMessage {
  to: string
  subject: string
  html: string
  text?: string
  type: string
  relatedEntityId?: string
  idempotencyKey: string
}

// A logging failure must never turn a successful provider send into a retry.
async function logEmail(values: Record<string, unknown>) {
  if (!getEnv("NEXT_PUBLIC_SUPABASE_URL") || !getEnv("SUPABASE_SERVICE_ROLE_KEY")) return
  try {
    const { error } = await createAdminClient().from("email_logs").insert(values)
    if (error) console.error("Could not record email delivery status", error.code)
  } catch { console.error("Could not record email delivery status") }
}

export async function sendEmail(message: EmailMessage) {
  const apiKey = getEnv("RESEND_API_KEY")
  const from = getEnv("EMAIL_FROM")
  if (!apiKey || !from) return { error: "Email delivery is not configured" }
  const log = { recipient: message.to, email_type: message.type, related_entity_id: message.relatedEntityId }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": message.idempotencyKey },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text, ...(getEnv("EMAIL_REPLY_TO") ? { reply_to: getEnv("EMAIL_REPLY_TO") } : {}) }),
    })
    const data = await response.json()
    if (!response.ok || !data.id) {
      // Do not log provider bodies: they can contain private request content.
      const error = `Email provider rejected the request (${response.status})`
      await logEmail({ ...log, status: "failed", failure_reason: error, failed_at: new Date().toISOString() })
      return { error }
    }
    await logEmail({ ...log, status: "sent", resend_message_id: data.id, sent_at: new Date().toISOString() })
    return { success: true, id: data.id as string }
  } catch {
    const error = "Email provider could not be reached"
    await logEmail({ ...log, status: "failed", failure_reason: error, failed_at: new Date().toISOString() })
    return { error }
  }
}
