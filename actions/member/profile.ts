"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { saveProfileDetails } from "@/lib/profile-details"
import { revalidatePath } from "next/cache"

/** Members edit their own profile. Gender and date of birth stay as registered. */
export async function memberSaveProfile(_profileId: string, data: Record<string, unknown>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Please sign in again." }

  // Always resolve the profile from the session, never from the request
  const { data: profile } = await createAdminClient().from("profiles").select("id").eq("owner_user_id", user.id).maybeSingle()
  if (!profile) return { error: "Profile not found" }

  const res = await saveProfileDetails(profile.id, data, { lockIdentity: true })
  if (res.error) return { error: res.error }

  revalidatePath("/member/profile")
  revalidatePath("/member/dashboard")
  return { success: true }
}
