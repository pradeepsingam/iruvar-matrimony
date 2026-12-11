
import { T } from "@/components/i18n/language-provider";
import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { ProfileCard } from "@/components/member/profile-card"
import { Star } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PROFILE_CARD_FIELDS } from "@/lib/profile-card-select"

export default async function FavouritesPage() {
  const { profile } = await requireVerifiedMember()
  const supabase = await createClient()

  // Fetch saved profiles
  const { data: favourites } = await supabase.from('favourites')
    .select(`
      id, created_at,
      target:profiles!target_profile_id(
        ${PROFILE_CARD_FIELDS}
      )
    `)
    .eq('owner_profile_id', profile.id)
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="border-b border-[var(--color-border)] pb-6">
        <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Shortlisted Profiles"}</T></h1>
        <p className="text-[var(--color-primary-text)] mt-2"><T>{"Profiles you have saved to review later."}</T></p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {favourites && favourites.length > 0 ? favourites.map((fav: any) => (
          <ProfileCard key={fav.id} profile={fav.target} />
        )) : (
          <div className="col-span-full py-20 text-center flex flex-col items-center justify-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg">
            <Star className="w-12 h-12 text-[var(--color-muted-text)] mb-4" />
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary-text)]"><T>{"No Saved Profiles"}</T></h3>
            <p className="text-[var(--color-muted-text)] mt-2"><T>{"Tap the star icon on any profile to shortlist it."}</T></p>
            <Link href="/member/search">
              <Button className="mt-4"><T>{"Browse Directory"}</T></Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
