
import { T } from "@/components/i18n/language-provider";
import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { ProfileCard } from "@/components/member/profile-card"
import { MatchCard } from "@/components/member/match-card"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { UserPlus, Heart, Star, Sparkles } from "lucide-react"
import { getProfileMatches } from "@/lib/matching"

export default async function MemberDashboard() {
  const { profile } = await requireVerifiedMember()
  const supabase = await createClient()

  // Recommended matches
  const { matches: newProfiles } = await getProfileMatches(profile.id, { limit: 4 })

  // Received interests count
  const { count: receivedCount } = await supabase.from('interests').select('*', { count: 'exact', head: true }).eq('receiver_profile_id', profile.id)
  
  // Shortlisted count
  const { count: shortlistedCount } = await supabase.from('favourites').select('*', { count: 'exact', head: true }).eq('owner_profile_id', profile.id)

  // Sent interests count
  const { count: sentCount } = await supabase.from('interests').select('*', { count: 'exact', head: true }).eq('sender_profile_id', profile.id)

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      
      <div className="flex flex-col md:flex-row gap-6 justify-between md:items-end">
        <div>
          <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Welcome back, "}</T>{profile.first_name}!</h1>
          <p className="text-[var(--color-primary-text)] mt-2"><T>{"Here is your Iruvar activity overview."}</T></p>
        </div>
        <div className="flex gap-3">
          <Link href="/member/profile"><Button variant="outline"><T>{"Edit Profile"}</T></Button></Link>
          <Link href="/member/search"><Button><T>{"Find Matches"}</T></Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Interests Received" value={receivedCount || 0} icon={Heart} href="/member/interests/received" />
        <StatCard title="Interests Sent" value={sentCount || 0} icon={UserPlus} href="/member/interests/sent" />
        <StatCard title="Shortlisted Profiles" value={shortlistedCount || 0} icon={Star} href="/member/favourites" />
      </div>

      <div className="pt-4 border-t border-[var(--color-border)]">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--color-primary)]" />
            <h2 className="text-xl font-serif font-bold text-[var(--color-primary-text)]"><T>{"New Matches For You"}</T></h2>
          </div>
          <Link href="/member/search">
            <Button variant="link" className="text-[var(--color-primary)]"><T>{"View all"}</T></Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newProfiles && newProfiles.length > 0 ? newProfiles.map((p: any) => (
            <MatchCard key={p.profile_id} match={p} />
          )) : (
            <div className="col-span-4 p-12 text-center text-[var(--color-muted-text)] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg"><T>{"No new matches found at this time. Update your preferences to see more."}</T></div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, href }: any) {
  return (
    <Link href={href} className="block p-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg hover:border-[var(--color-primary)] transition-colors group">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--color-muted-text)] group-hover:text-[var(--color-primary)] transition-colors"><T>{title}</T></p>
          <p className="text-3xl font-bold text-[var(--color-primary-text)] mt-1">{value}</p>
        </div>
        <div className="p-3 bg-red-50 text-[var(--color-primary)] rounded-full">
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </Link>
  )
}
