
import { T } from "@/components/i18n/language-provider";
import { getMemberProfile } from "@/lib/member-auth"
import { redirect } from "next/navigation"
import { UserCheck } from "lucide-react"

export default async function PendingVerificationPage() {
  const { isRestricted, profile } = await getMemberProfile()
  if (!isRestricted) redirect("/member/dashboard")
  
  return (
    <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
        <UserCheck className="w-8 h-8 text-[var(--color-primary)]" />
      </div>
      <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)] tracking-tight"><T>{"Account Under Review"}</T></h1>
      <div className="max-w-md space-y-4 mt-6 text-[var(--color-primary-text)] leading-relaxed">
        {profile.account_status === 'suspended' ? (
          <p className="text-red-700 font-medium"><T>{"Your account has been suspended by an administrator."}</T></p>
        ) : (
          <>
            <p><T>{"Your profile is currently being reviewed by our team. We manually verify all members to ensure Iruvar remains a safe, authentic, and high-quality community."}</T></p>
            <p className="text-sm text-[var(--color-muted-text)]"><T>{"This usually takes 24-48 hours. We will send you an email once you're approved."}</T></p>
          </>
        )}
      </div>
    </div>
  )
}
