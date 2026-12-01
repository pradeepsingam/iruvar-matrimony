import { createAdminClient } from "@/lib/supabase/admin"

// Homepage-featured profiles are stored in profiles.show_on_homepage.

/**
 * Gets all profile IDs designated to show on the homepage.
 */
export async function getFeaturedProfileIds(): Promise<string[]> {
  const { data, error } = await createAdminClient()
    .from("profiles")
    .select("id")
    .eq("show_on_homepage", true)

  if (error) {
    console.error("Failed to load featured profiles:", error.message)
    return []
  }
  return (data ?? []).map((p) => p.id)
}

/**
 * Sets whether a profile should show on the homepage.
 */
export async function setProfileHomepageStatus(profileId: string, shouldShow: boolean): Promise<boolean> {
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ show_on_homepage: shouldShow })
    .eq("id", profileId)

  if (error) throw new Error(`Could not update homepage status: ${error.message}`)
  return shouldShow
}

/**
 * Checks if a specific profile is featured on homepage.
 */
export async function isProfileFeatured(profileId: string): Promise<boolean> {
  const { data } = await createAdminClient()
    .from("profiles")
    .select("show_on_homepage")
    .eq("id", profileId)
    .maybeSingle()
  return data?.show_on_homepage === true
}
