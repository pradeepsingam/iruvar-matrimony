
import { T } from "@/components/i18n/language-provider";
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { ResetPasswordForm } from "@/components/forms/reset-password-form"

export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Link expired"}</T></h2>
        <p className="text-sm text-[var(--color-muted-text)]"><T>{"This password reset link is invalid or has expired. Please request a new one."}</T></p>
        <Link href="/forgot-password" className="inline-block text-sm font-medium text-[var(--color-primary)] hover:underline"><T>{"Request a new link"}</T></Link>
      </div>
    )
  }

  return <ResetPasswordForm email={user.email ?? ""} />
}
