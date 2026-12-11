
import { T } from "@/components/i18n/language-provider";
import { getMemberProfile } from "@/lib/member-auth"
import { ChangePasswordForm } from "@/components/forms/change-password-form"
import { createClient } from "@/lib/supabase/server"
import { EmailPreferencesForm } from "@/components/member/email-preferences-form"
import { Settings } from "lucide-react"

export default async function MemberSettingsPage() {
  const { user } = await getMemberProfile()
  const db = await createClient()
  const { data: preferences } = await db.from("member_notification_preferences").select("match_emails,interest_emails").eq("user_id", user.id).maybeSingle()

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center">
          <Settings className="w-5 h-5 text-[var(--color-primary)]" />
        </div>
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Account Settings"}</T></h1>
          <p className="text-sm text-[var(--color-muted-text)]"><T>{"Signed in as "}</T>{user.email}</p>
        </div>
      </div>

      <EmailPreferencesForm matchEmails={preferences?.match_emails !== false} interestEmails={preferences?.interest_emails !== false} />
      <ChangePasswordForm />
    </div>
  )
}
