import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export async function sendEmail({
  to,
  subject,
  html,
  type,
  relatedEntityId
}: {
  to: string,
  subject: string,
  html: string,
  type: string,
  relatedEntityId?: string
}) {
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'Iruvar Support <noreply@iruvar.example>',
        to,
        subject,
        html
      })
    })

    const data = await res.json()

    if (!res.ok) {
      throw new Error(data.message || 'Email delivery failed')
    }

    await supabaseAdmin.from('email_logs').insert({
      recipient: to,
      email_type: type,
      related_entity_id: relatedEntityId,
      resend_message_id: data.id,
      status: 'sent',
      sent_at: new Date().toISOString()
    })

    return { success: true, id: data.id }

  } catch (error: any) {
    await supabaseAdmin.from('email_logs').insert({
      recipient: to,
      email_type: type,
      related_entity_id: relatedEntityId,
      status: 'failed',
      failure_reason: error.message,
      failed_at: new Date().toISOString()
    })

    return { error: error.message }
  }
}
