"use server"

import { revalidatePath } from "next/cache"
import { createAdminClient } from "@/lib/supabase/admin"
import { requirePermission } from "@/lib/permissions"
import { getSiteSettings, siteSettingsSchema, type SiteSettings } from "@/lib/settings"

export async function updateSiteSettingsAction(input: SiteSettings) {
  const auth = await requirePermission("settings.manage")
  if (!auth) return { error: "Unauthorized" }

  const parsed = siteSettingsSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid settings" }

  const before = await getSiteSettings()
  const changed = (Object.keys(parsed.data) as (keyof SiteSettings)[]).filter(
    (key) => parsed.data[key] !== before[key]
  )
  if (changed.length === 0) return { success: true }

  const supabase = createAdminClient()
  const now = new Date().toISOString()
  const { error } = await supabase.from("site_settings").upsert(
    changed.map((key) => ({ key, value: parsed.data[key], updated_at: now, updated_by: auth.user.id })),
    { onConflict: "key" }
  )
  if (error) {
    if (error.code === "PGRST205" || error.message.includes("Could not find the table")) {
      return { error: "Settings table is missing. Apply the site_settings migration in Supabase first." }
    }
    return { error: error.message }
  }

  await supabase.from("audit_logs").insert({
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: "update_site_settings",
    entity_type: "site_settings",
    old_values: Object.fromEntries(changed.map((k) => [k, before[k]])),
    new_values: Object.fromEntries(changed.map((k) => [k, parsed.data[k]])),
  })

  revalidatePath("/", "layout")
  return { success: true }
}
