import { getMemberProfile } from "@/lib/member-auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { PreferencesForm } from "@/components/member/preferences-form"

export default async function MemberPreferencesPage() {
  const { profile, user } = await getMemberProfile()
  const supabase = await createClient()

  // Fetch partner_preferences
  const { data: preferences } = await supabase
    .from("partner_preferences")
    .select("*")
    .eq("profile_id", profile.id)
    .single()

  // Fetch reference data for selects using admin client so RLS doesn't block
  const adminClient = createAdminClient()
  const [{ data: religions }, { data: communities }, { data: countries }] = await Promise.all([
    adminClient.from("ref_religions").select("*").order("name"),
    adminClient.from("ref_communities").select("*").order("name"),
    adminClient.from("ref_countries").select("*").order("name"),
  ])

  const referenceData = {
    religions: religions && religions.length > 0 ? religions : [],
    communities: communities && communities.length > 0 ? communities : [],
    countries: countries && countries.length > 0 ? countries : [],
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-[var(--color-primary-text)]">Partner Preferences</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          Customize your matching criteria. Our matching engine will prioritize profiles that match your caste, religion, language, and country preferences.
        </p>
      </div>

      <PreferencesForm 
        profileId={profile.id}
        initialData={preferences || {}}
        referenceData={referenceData}
      />
    </div>
  )
}
