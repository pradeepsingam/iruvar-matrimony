"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { cleanPreferences } from "@/lib/preferences"
import { revalidatePath } from "next/cache"

export async function updatePartnerPreferences(profileId: string, data: Record<string, unknown>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Please sign in again." }

  // Members may only change their own preferences
  const admin = createAdminClient()
  const { data: profile } = await admin.from("profiles").select("id").eq("id", profileId).eq("owner_user_id", user.id).maybeSingle()
  if (!profile) return { error: "Unauthorized" }

  const { error } = await admin.from("partner_preferences").upsert(cleanPreferences(profileId, data), { onConflict: "profile_id" })
  if (error) return { error: error.message }

  revalidatePath("/member/preferences")
  revalidatePath("/member/matches")
  return { success: true }
}
