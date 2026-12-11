import { privatePageMetadata } from "@/lib/seo";

import { LanguageSwitch } from "@/components/i18n/language-switch";
import { T } from "@/components/i18n/language-provider";
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { redirect } from "next/navigation"
import { OnboardingWizard } from "@/components/forms/onboarding-wizard"

export const metadata = privatePageMetadata;

export default async function OnboardingPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect("/login")
  }

  const { data: adminData } = await supabase.from("admin_users").select("role").eq("id", user.id).maybeSingle()
  if (adminData && adminData.role !== "member") redirect("/admin/dashboard")

  if (!user.email_confirmed_at && user.email) {
    redirect("/verify-email?" + new URLSearchParams({ email: user.email }))
  }

  const { data: profile } = await supabase
    .from("profiles").select("*").eq("owner_user_id", user.id).maybeSingle()

  if (!profile) {
    return (
      <main className="mx-auto max-w-lg space-y-4 px-6 py-16">
        <h1 className="text-2xl font-semibold text-primary">We couldn’t load your profile</h1>
        <p>Refresh this page to try again. If it still won’t load, contact Iruvar support.</p>
        <a className="font-medium text-primary underline" href="/contact">Contact support</a>
      </main>
    )
  }

  if (profile.registration_status === "completed") {
    redirect("/member")
  }

  // Fetch reference data for selects using admin client so public ref tables are never blocked by RLS
  const adminClient = createAdminClient()
  
  const fetchSafe = async (table: string) => {
    const { data, error } = await adminClient.from(table).select("*").order("name")
    if (error) return []
    return data || []
  }

  const [
    religions, communities, denominations, countries,
    maritalStatuses, motherTongues
  ] = await Promise.all([
    fetchSafe("ref_religions"),
    fetchSafe("ref_communities"),
    fetchSafe("ref_denominations"),
    fetchSafe("ref_countries"),
    fetchSafe("ref_marital_statuses"),
    fetchSafe("ref_mother_tongues")
  ])

  const referenceData = {
    religions: religions && religions.length > 0 ? religions : [
      { id: "1dedd02c-e298-4156-a7c1-018f48d18197", name: "Hinduism" },
      { id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Christianity" },
      { id: "d474756e-0a69-4a19-9b2d-b8fe32413b49", name: "Islam" },
      { id: "39c8bb33-1c2d-4c0c-b8d7-2c752b5efd7e", name: "Buddhism" },
      { id: "7e24e5e4-1d12-4d27-a233-6b261d129c7c", name: "Jainism" },
      { id: "ceee2104-576d-4a45-aad3-ef5a34c587be", name: "Not Religious / Spiritual" },
      { id: "c2e97b8d-5c25-44b8-a75f-5d0a19636715", name: "Other" },
    ],
    communities: communities && communities.length > 0 ? communities : [
      { id: "4bd4b777-580b-4c8e-a1e0-51482f6ab0d1", name: "Vellalar" },
      { id: "bfe4967f-7f14-420c-b450-5270b565fe0e", name: "Karaiyar" },
      { id: "77bb0431-cafa-450a-bdc2-3970ed532b49", name: "Mukkuvar" },
      { id: "2e4db696-3960-45d8-a7b1-3b1bc24ddbca", name: "Chettiar" },
      { id: "cb560ee1-df30-436d-9ce3-dcb0c97c0e06", name: "Brahmin" },
      { id: "3143a5c9-27a3-49fb-b4a7-5bbfe4e8a767", name: "Viswakarma" },
      { id: "c161ddee-8911-4b76-9641-aff50e9c7934", name: "Nadar" },
      { id: "7c8869ce-67b9-43a2-b4f8-3f5452137697", name: "Pillai" },
      { id: "37e2a352-df41-449b-bbd0-9420c4a1cab9", name: "Any / Open to all" },
      { id: "a64fd53c-c768-4a17-a10b-63a61843822f", name: "Other" },
    ],
    denominations: denominations && denominations.length > 0 ? denominations : [
      { id: "1be9223b-6e82-431a-9d3c-9b12336d0fdb", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Roman Catholic" },
      { id: "186f5fca-9bb9-4af0-bd1b-6139497e6131", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Protestant" },
      { id: "a55a8a57-a607-4744-a32f-351adb507948", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Pentecostal" },
      { id: "acfdcbef-2089-4faa-b3f2-bf75dc9fc58f", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Church of South India (CSI)" },
      { id: "682f7a38-f482-453b-9bd4-3afdb0ddb801", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Seventh-day Adventist" },
      { id: "0b8c0046-1270-4db1-9d5d-3660f3e28378", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Other Christian" },
    ],
    countries: countries && countries.length > 0 ? countries : [
      { id: "8ad05012-f66d-4ee0-a57a-46cfeb50cf3d", name: "Sri Lanka" },
      { id: "cb675406-a0ef-43d7-8eb9-6d147e24dcc6", name: "Canada" },
      { id: "a55fc5d0-58e3-4dd9-9330-825477e35722", name: "United Kingdom" },
      { id: "b944e5c7-bb32-4d9b-8e3f-98f98908315d", name: "Australia" },
      { id: "9449f0e1-d499-4994-86ae-72eb9987835d", name: "India" },
      { id: "e5fe34ee-5501-4cae-bdc0-a78aac297467", name: "United States" },
      { id: "3c1febc6-162b-4dc4-baa7-ce40f0594240", name: "France" },
      { id: "2ee4df1d-6171-4356-8f21-cb12422362bf", name: "Germany" },
      { id: "f194b642-1e11-4e79-b82c-23f945f3780b", name: "Switzerland" },
    ],
    marital_statuses: maritalStatuses && maritalStatuses.length > 0 ? maritalStatuses : [
      { id: "1", name: "Never Married" },
      { id: "2", name: "Divorced" },
      { id: "3", name: "Widowed" },
    ],
    mother_tongues: motherTongues && motherTongues.length > 0 ? motherTongues : [
      { id: "1", name: "Tamil" },
      { id: "2", name: "English" },
      { id: "3", name: "Sinhala" },
      { id: "4", name: "Other" },
    ]
  }

  // Flatten profile data from related tables if resuming (simplified for demo)
  // In a full implementation, you'd fetch profile_education, profile_family, etc. and merge them into initialData.

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex justify-end mb-4"><LanguageSwitch /></div>
      <div className="text-center mb-8">
        <h1 className="text-4xl font-serif font-extrabold text-[var(--color-primary)] tracking-tight"><T>{"Create Your Profile"}</T></h1>
        <p className="mt-4 text-lg text-[var(--color-primary-text)] font-sans max-w-2xl mx-auto leading-relaxed"><T>{"Take your time to fill out these details carefully. A complete and honest profile is the first step to finding your life partner with Iruvar."}</T></p>
      </div>
      
      <OnboardingWizard 
        profileId={profile.id} 
        initialStep={profile.registration_step || 1} 
        referenceData={referenceData}
        initialData={profile} 
      />
    </div>
  )
}
