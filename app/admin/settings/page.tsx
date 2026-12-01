import { requirePagePermission } from "@/lib/permissions"
import { getSiteSettings } from "@/lib/settings"
import { SettingsForm } from "@/components/admin/settings-form"

export default async function SettingsPage() {
  await requirePagePermission("settings.manage")
  const settings = await getSiteSettings()

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Settings</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          Site-wide options for contact details, registration, member photos and announcements.
        </p>
      </div>
      <SettingsForm initial={settings} />
    </div>
  )
}
