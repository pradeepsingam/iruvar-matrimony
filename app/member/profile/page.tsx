
import { T } from "@/components/i18n/language-provider";
import Link from "next/link"
import { getMemberProfile } from "@/lib/member-auth"
import { loadProfileForEdit } from "@/lib/profile-details"
import { createAdminClient } from "@/lib/supabase/admin"
import { mediaUrl } from "@/lib/media-url"
import { AdminEditProfileForm } from "@/components/admin/admin-edit-profile-form"
import { BadgeCheck, Clock, Camera } from "lucide-react"

const STATUS: Record<string, { label: string; className: string }> = {
  verified: { label: "Verified", className: "bg-green-50 text-green-700 border-green-200" },
  admin_pending: { label: "Awaiting review", className: "bg-amber-50 text-amber-700 border-amber-200" },
  rejected: { label: "Changes needed", className: "bg-red-50 text-red-700 border-red-200" },
  draft: { label: "Incomplete", className: "bg-gray-50 text-gray-600 border-gray-200" },
}

export default async function MemberProfilePage() {
  const { profile } = await getMemberProfile()
  const loaded = await loadProfileForEdit(profile.id)

  const { data: photos } = await createAdminClient()
    .from("profile_photos")
    .select("object_key, is_primary, visibility")
    .eq("profile_id", profile.id)
  const visible = (photos ?? []).filter((p) => p.visibility !== "hidden")
  const primary = visible.find((p) => p.is_primary) ?? visible[0]
  const isFemale = profile.gender?.toLowerCase() === "female"
  const status = STATUS[profile.verification_status] ?? STATUS.draft

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <img
          src={primary ? mediaUrl(primary.object_key) : isFemale ? "/avatar-female.jpg" : "/avatar-male.jpg"}
          alt="Your profile photo"
          className="w-20 h-20 rounded-full object-cover object-top border border-[var(--color-border)]"
        />
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)] truncate">
            {[profile.first_name, profile.last_name].filter(Boolean).join(" ") || "My Profile"}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--color-muted-text)]">
            <span className="font-mono">{profile.public_id}</span>
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border ${status.className}`}>
              {profile.verification_status === "verified" ? <BadgeCheck className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              <T>{status.label}</T>
            </span>
          </div>
        </div>
        <Link
          href="/member/photos"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-primary)] border border-[var(--color-border)] rounded-md px-3 py-2 hover:bg-[var(--color-background)] self-start sm:self-auto"
        >
          <Camera className="w-4 h-4" /><T>{" Manage photos"}</T></Link>
      </div>

      {loaded ? (
        <AdminEditProfileForm profileId={profile.id} mode="member" initialData={loaded.initialData} refData={loaded.refData} />
      ) : (
        <p className="text-sm text-red-600"><T>{"We couldn’t load your profile. Please refresh the page."}</T></p>
      )}
    </div>
  )
}
