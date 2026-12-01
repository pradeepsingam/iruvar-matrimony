"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { requirePermission } from "@/lib/permissions"
import { cleanPreferences } from "@/lib/preferences"
import { revalidatePath } from "next/cache"

/** Admin/staff: set a member's partner preferences on their behalf. */
export async function adminUpdatePartnerPreferences(profileId: string, data: Record<string, unknown>) {
  const auth = await requirePermission("members.edit")
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()
  const [{ data: profile }, { data: before }] = await Promise.all([
    supabase.from("profiles").select("id").eq("id", profileId).maybeSingle(),
    supabase.from("partner_preferences").select("age_min, age_max, height_min_cm, height_max_cm, religion_ids, community_ids, mother_tongues, countries").eq("profile_id", profileId).maybeSingle(),
  ])
  if (!profile) return { error: "Member not found" }

  const row = cleanPreferences(profileId, data)
  const { error } = await supabase.from("partner_preferences").upsert(row, { onConflict: "profile_id" })
  if (error) return { error: error.message }

  const { profile_id: _p, updated_at: _u, ...newValues } = row
  await supabase.from("audit_logs").insert({
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: "update_partner_preferences",
    entity_type: "profile",
    entity_id: profileId,
    old_values: before ?? null,
    new_values: newValues,
  })

  revalidatePath("/admin/preferences")
  revalidatePath(`/admin/preferences/${profileId}`)
  revalidatePath("/admin/matches")
  return { success: true }
}
