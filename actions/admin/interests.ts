"use server"

import { requirePermission } from "@/lib/permissions"
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { revalidatePath } from "next/cache"

export async function updateInterestStatus(interestId: string, status: string, notes?: string) {
  const auth = await requirePermission("interests.manage")
  if (!auth) return { error: "Unauthorized" }
  const supabaseAdmin = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  if (!["pending", "contacted", "accepted", "declined", "rejected", "closed"].includes(status)) return { error: "Invalid interest status" }
  const updates: any = { status }
  
  if (status === 'contacted') updates.contacted_at = new Date().toISOString()
  if (status === 'closed' || status === 'accepted' || status === 'declined') updates.resolved_at = new Date().toISOString()
  if (notes) updates.admin_status = notes

  const { error } = await supabaseAdmin.from('interests').update(updates).eq('id', interestId)
  
  if (error) return { error: error.message }

  // Audit
  await supabaseAdmin.from('audit_logs').insert({
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: `update_interest_status_${status}`,
    entity_type: 'interest',
    entity_id: interestId,
    new_values: updates
  })

  revalidatePath('/admin/interests')
  revalidatePath('/member/dashboard')
  revalidatePath('/member/interests/sent')
  revalidatePath('/member/interests/received')
  return { success: true }
}
