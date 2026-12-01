import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { requirePagePermission } from "@/lib/permissions"
import { loadProfileForEdit } from "@/lib/profile-details"
import { AdminEditProfileForm } from "@/components/admin/admin-edit-profile-form"

export default async function AdminEditProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requirePagePermission("members.edit")

  const loaded = await loadProfileForEdit(id)
  if (!loaded) notFound()
  const { profile, initialData, refData } = loaded

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/admin/members/${id}`} className="text-[var(--color-muted-text)] hover:text-[var(--color-primary)]" aria-label="Back to member">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Edit Profile</h1>
          <p className="text-sm font-mono text-[var(--color-muted-text)] mt-1">
            {String(profile.public_id)} — {String(profile.first_name ?? "")} {String(profile.last_name ?? "")}
          </p>
        </div>
      </div>

      <AdminEditProfileForm profileId={String(profile.id)} initialData={initialData} refData={refData} />
    </div>
  )
}
