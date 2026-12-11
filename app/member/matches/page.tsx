
import { T } from "@/components/i18n/language-provider";
import { requireVerifiedMember } from "@/lib/member-auth"
import { getProfileMatches } from "@/lib/matching"
import { MatchCard } from "@/components/member/match-card"
import { Button } from "@/components/ui/button"
import { Sparkles, SlidersHorizontal } from "lucide-react"
import Link from "next/link"

export default async function MatchesPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { profile } = await requireVerifiedMember()

  // Pagination
  const page = Math.max(1, parseInt((await searchParams).page || "1") || 1)
  const pageSize = 12
  const from = (page - 1) * pageSize

  const { matches, total, hasPreferences } = await getProfileMatches(profile.id, { limit: pageSize, offset: from })
  const hasNextPage = from + matches.length < total

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      
      <div className="flex flex-col md:flex-row gap-6 justify-between md:items-end border-b border-[var(--color-border)] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-[var(--color-primary)]" />
            <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Recommended Matches"}</T></h1>
          </div>
          <p className="text-[var(--color-primary-text)]">
            {hasPreferences
              ? "Profiles ranked by your custom partner preferences."
              : "Set your partner preferences to see how well each profile matches you."}
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/member/preferences">
            <Button variant="outline" className="gap-2"><SlidersHorizontal className="w-4 h-4" /><T>{" Edit Preferences"}</T></Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {matches && matches.length > 0 ? matches.map((match: any) => (
          <MatchCard key={match.profile_id} match={match} />
        )) : (
          <div className="col-span-full py-20 text-center bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg">
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary-text)]"><T>{"No more matches found."}</T></h3>
            <p className="text-[var(--color-muted-text)] mt-2"><T>{"Try relaxing your partner preferences to see a wider range of profiles."}</T></p>
            <Link href="/member/preferences">
              <Button className="mt-4"><T>{"Update Preferences"}</T></Button>
            </Link>
          </div>
        )}
      </div>

      {/* Pagination */}
      {(page > 1 || hasNextPage) && (
        <div className="flex justify-center pt-8 gap-2">
          {page > 1 && (
            <a href={`?page=${page - 1}`}><Button variant="outline"><T>{"Previous"}</T></Button></a>
          )}
          {hasNextPage && (
            <a href={`?page=${page + 1}`}><Button variant="outline"><T>{"Next"}</T></Button></a>
          )}
        </div>
      )}
    </div>
  )
}
