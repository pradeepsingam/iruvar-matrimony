import { publicPageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import Link from "next/link"
import { RegisterForm } from "@/components/forms/register-form"
import { getSiteSettings } from "@/lib/settings"

export const metadata = publicPageMetadata("/register", "Register for Tamil Matrimony", "Create your Iruvar matrimony account for yourself or a family member. Verify your email, complete your profile, and submit it for review.");

export default async function RegisterPage() {
  const settings = await getSiteSettings()

  if (!settings.registrations_open) {
    return (
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Registrations paused"}</T></h1>
        <p className="text-sm text-[var(--color-muted-text)]">{settings.registrations_closed_message}</p>
        <Link href="/login" className="inline-block text-sm font-medium text-[var(--color-primary)] underline"><T>{"Already a member? Log in"}</T></Link>
      </div>
    )
  }

  return <RegisterForm />
}
