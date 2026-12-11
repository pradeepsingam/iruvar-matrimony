"use server"

import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from "next/cache"
import { billingMode, getMembership, hasPaidAccess } from "@/lib/billing/membership"


export async function expressInterest(receiverProfileId: string) {
  const { profile: sender, user } = await requireVerifiedMember()
  if (billingMode()) {
    try {
      if (!hasPaidAccess(await getMembership(user.id))) {
        return { error: "An active Iruvar Premium membership is required to send an interest.", upgradeRequired: true }
      }
    } catch {
      return { error: "Billing status is temporarily unavailable. Please try again." }
    }
  }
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

  // Notifications are queued by the interests trigger in the same transaction.

  revalidatePath('/member/dashboard')
  revalidatePath('/member/matches')
  revalidatePath('/member/search')
  revalidatePath('/member/interests/sent')
  return { success: true }
}
