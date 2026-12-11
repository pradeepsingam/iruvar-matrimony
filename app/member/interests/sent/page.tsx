
import { T } from "@/components/i18n/language-provider";
import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { ProfileCard } from "@/components/member/profile-card"
import { HeartOff } from "lucide-react"
import { PROFILE_CARD_FIELDS } from "@/lib/profile-card-select"

export default async function SentInterestsPage() {
  const { profile } = await requireVerifiedMember()
  const supabase = await createClient()

  // Fetch sent interests + profile info of receivers
  const { data: interests } = await supabase.from('interests')
    .select(`
      id, status, created_at,
      receiver:profiles!receiver_profile_id(
        ${PROFILE_CARD_FIELDS}
      )
    `)
    .eq('sender_profile_id', profile.id)
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="border-b border-[var(--color-border)] pb-6">
        <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Sent Interests"}</T></h1>
        <p className="text-[var(--color-primary-text)] mt-2"><T>{"Members you have expressed interest in."}</T></p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {interests && interests.length > 0 ? interests.map((interest: any) => (
          <div key={interest.id} className="relative group">
            <ProfileCard profile={interest.receiver} />
            <div className="absolute top-12 left-0 right-0 z-10 mx-auto w-max px-3 py-1 rounded-full text-xs font-bold shadow-md bg-white border border-gray-200 uppercase tracking-wider text-[var(--color-primary)]"><T>{"Status: "}</T>{interest.status}
            </div>
          </div>
        )) : (
          <div className="col-span-full py-20 text-center flex flex-col items-center justify-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg">
            <HeartOff className="w-12 h-12 text-[var(--color-muted-text)] mb-4" />
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary-text)]"><T>{"No Sent Interests"}</T></h3>
            <p className="text-[var(--color-muted-text)] mt-2"><T>{"When you express interest in someone, they will appear here."}</T></p>
          </div>
        )}
      </div>
    </div>
  )
}
