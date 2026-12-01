"use server"

import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { sendEmail } from "@/lib/email"
import { revalidatePath } from "next/cache"


export async function expressInterest(receiverProfileId: string) {
  const { profile: sender } = await requireVerifiedMember()
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const supabase = await createClient()

  if (sender.id === receiverProfileId) {
    return { error: "Cannot send interest to yourself." }
  }

  // Verify receiver is eligible
  const { data: receiver } = await supabaseAdmin.from('profiles')
    .select('id, public_id, first_name, last_name, verification_status, account_status, searchable')
    .eq('id', receiverProfileId)
    .single()

  if (!receiver || receiver.verification_status !== 'verified' || receiver.account_status !== 'active' || !receiver.searchable) {
    return { error: "This profile is not currently accepting interests." }
  }

  // Check for existing interest
  const { data: existing } = await supabaseAdmin.from('interests')
    .select('id')
    .eq('sender_profile_id', sender.id)
    .eq('receiver_profile_id', receiverProfileId)
    .single()

  if (existing) {
    return { error: "You have already sent an interest to this member." }
  }

  // Insert interest
  const { data: interest, error } = await supabaseAdmin.from('interests')
    .insert({
      sender_profile_id: sender.id,
      receiver_profile_id: receiverProfileId,
      status: 'pending'
    })
    .select('id')
    .single()

  if (error) return { error: error.message }

  // Get receiver email
  const { data: receiverPrivate } = await supabaseAdmin.from('profile_private').select('contact_email').eq('profile_id', receiverProfileId).single()
  const receiverEmail = receiverPrivate?.contact_email

  // 1. Send Email to Member B
  if (receiverEmail) {
    await sendEmail({
      to: receiverEmail,
      subject: "Someone has expressed interest in your Iruvar profile",
      html: `
        <div style="font-family: sans-serif; color: #333;">
          <h2>Good news!</h2>
          <p>A verified Iruvar member has expressed interest in your profile.</p>
          <p>Please contact the Iruvar support team to proceed and learn more about this match.</p>
          <br/>
          <p>Best regards,</p>
          <p>The Iruvar Team</p>
        </div>
      `,
      type: 'interest_received_member',
      relatedEntityId: interest.id
    })
  }

  // 2. Send Email to Admin (We'll use a dummy admin email or from env, or log it)
  await sendEmail({
    to: 'admin@iruvar.example', // In production, route to actual admin
    subject: `New Interest: ${sender.public_id} -> ${receiver.public_id}`,
    html: `
      <div style="font-family: sans-serif; color: #333;">
        <h2>New Interest Submitted</h2>
        <p><strong>Sender:</strong> ${sender.first_name} ${sender.last_name} (${sender.public_id})</p>
        <p><strong>Receiver:</strong> ${receiver.first_name} ${receiver.last_name} (${receiver.public_id})</p>
        <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL}/admin/interests">Review in Admin Dashboard</a></p>
      </div>
    `,
    type: 'interest_received_admin',
    relatedEntityId: interest.id
  })

  // 3. Create notification for Member B
  const { data: receiverAuth } = await supabaseAdmin.from('profiles').select('owner_user_id').eq('id', receiverProfileId).single()
  if (receiverAuth?.owner_user_id) {
    await supabaseAdmin.from('notifications').insert({
      user_id: receiverAuth.owner_user_id,
      type: 'interest_received',
      title: 'New Interest Received',
      body: 'A member has expressed interest in your profile. Contact support for details.',
      related_entity_id: interest.id
    })
  }

  revalidatePath('/member/dashboard')
  revalidatePath('/member/matches')
  revalidatePath('/member/search')
  revalidatePath('/member/interests/sent')
  return { success: true }
}
