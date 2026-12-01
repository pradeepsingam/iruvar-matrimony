import { requireAdmin } from "@/lib/permissions"
import { ROLE_LABELS } from "@/lib/roles"
import { ChangePasswordForm } from "@/components/forms/change-password-form"

export default async function AdminAccountPage() {
  const auth = await requireAdmin()
  if (!auth) return null

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">My Account</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          Signed in as {auth.user.email} · {ROLE_LABELS[auth.role as keyof typeof ROLE_LABELS] ?? auth.role}
        </p>
      </div>
      <ChangePasswordForm />
    </div>
  )
}
