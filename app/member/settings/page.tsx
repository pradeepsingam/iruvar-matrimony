import { getMemberProfile } from "@/lib/member-auth"
import { ChangePasswordForm } from "@/components/forms/change-password-form"
import { Settings } from "lucide-react"

export default async function MemberSettingsPage() {
  const { user } = await getMemberProfile()

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
          <Settings className="w-5 h-5 text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Account Settings</h1>
          <p className="text-sm text-[var(--color-muted-text)]">Signed in as {user.email}</p>
        </div>
      </div>

      <ChangePasswordForm />
    </div>
  )
}
