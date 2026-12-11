
import { T } from "@/components/i18n/language-provider";
import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { PhotoManager } from "@/components/shared/photo-manager"
import { Camera } from "lucide-react"

export default async function MemberPhotosPage() {
  const { profile } = await requireVerifiedMember()
  const supabase = await createClient()

  const { data: photos } = await supabase
    .from("profile_photos")
    .select("id, object_key, is_primary, visibility, position")
    .eq("profile_id", profile.id)
    .order("position", { ascending: true })

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
          <Camera className="w-5 h-5 text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"My Photos"}</T></h1>
          <p className="text-sm text-[var(--color-muted-text)]"><T>{"Manage your profile photos"}</T></p>
        </div>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6">
        <PhotoManager
          profileId={profile.id}
          photos={photos || []}
          gender={profile.gender}
          isAdmin={false}
        />
      </div>
    </div>
  )
}
