"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { requirePermission } from "@/lib/permissions"
import { saveProfileDetails } from "@/lib/profile-details"
import { revalidatePath } from "next/cache"

export async function adminSaveProfile(profileId: string, data: Record<string, unknown>) {
  const auth = await requirePermission("members.edit")
  if (!auth) return { error: "Unauthorized" }

  const res = await saveProfileDetails(profileId, data)
  if (res.error) return { error: res.error }

  await createAdminClient().from("audit_logs").insert({
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: "edit_profile",
    entity_type: "profile",
    entity_id: profileId,
  })

  revalidatePath(`/admin/members/${profileId}`)
  revalidatePath(`/admin/members/${profileId}/edit`)
  return { success: true }
}
