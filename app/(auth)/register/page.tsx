import Link from "next/link"
import { RegisterForm } from "@/components/forms/register-form"
import { getSiteSettings } from "@/lib/settings"

export default async function RegisterPage() {
  const settings = await getSiteSettings()

  if (!settings.registrations_open) {
    return (
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Registrations paused</h1>
        <p className="text-sm text-[var(--color-muted-text)]">{settings.registrations_closed_message}</p>
        <Link href="/login" className="inline-block text-sm font-medium text-[var(--color-primary)] underline">
          Already a member? Log in
        </Link>
      </div>
    )
  }

  return <RegisterForm />
}
