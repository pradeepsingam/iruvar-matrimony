import Link from "next/link"
import { notFound } from "next/navigation"
import { requirePagePermission } from "@/lib/permissions"
import { createAdminClient } from "@/lib/supabase/admin"
import { PreferencesForm } from "@/components/member/preferences-form"
import { ChevronLeft } from "lucide-react"

export default async function AdminEditPreferencesPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePagePermission("members.edit")
  const { id } = await params
  const supabase = createAdminClient()

  const [{ data: profile }, { data: preferences }, { data: religions }, { data: communities }, { data: countries }] = await Promise.all([
    supabase.from("profiles").select("id, public_id, first_name, last_name, gender").eq("id", id).maybeSingle(),
    supabase.from("partner_preferences").select("*").eq("profile_id", id).maybeSingle(),
    supabase.from("ref_religions").select("*").order("name"),
    supabase.from("ref_communities").select("*").order("name"),
    supabase.from("ref_countries").select("*").order("name"),
  ])
  if (!profile) notFound()

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/preferences" className="inline-flex items-center gap-1 text-xs text-[var(--color-primary)] hover:underline">
          <ChevronLeft className="w-3.5 h-3.5" /> Partner Preferences
        </Link>
        <h1 className="mt-2 text-2xl font-serif font-extrabold text-[var(--color-primary)]">
          {profile.public_id} · {[profile.first_name, profile.last_name].filter(Boolean).join(" ") || "Unnamed"}
        </h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          {preferences ? "Editing" : "Setting"} partner preferences on this member&rsquo;s behalf. Changes are recorded in the audit log.{" "}
          <Link href={`/admin/matches?profile=${profile.id}`} className="text-[var(--color-primary)] underline">See their matches</Link>
        </p>
      </div>

      <PreferencesForm
        profileId={profile.id}
        mode="admin"
        initialData={preferences ?? {}}
        referenceData={{ religions: religions ?? [], communities: communities ?? [], countries: countries ?? [] }}
      />
    </div>
  )
}
