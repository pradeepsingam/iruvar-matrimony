import Link from "next/link"
import { requirePagePermission } from "@/lib/permissions"
import { createAdminClient } from "@/lib/supabase/admin"
import { getProfileMatches, ageOn } from "@/lib/matching"
import { mediaUrl } from "@/lib/media-url"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Sparkles, Check, X, ChevronLeft, ChevronRight } from "lucide-react"

const PAGE_SIZE = 20

export default async function MatchSuggestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ profile?: string; page?: string }>
}) {
  await requirePagePermission("matches.manage")
  const params = await searchParams
  const page = Math.max(1, Number(params.page) || 1)
  const supabase = createAdminClient()

  const { data: members } = await supabase
    .from("profiles")
    .select("id, public_id, first_name, last_name, gender")
    .eq("verification_status", "verified")
    .eq("account_status", "active")
    .order("public_id")

  const selected = (members ?? []).find((m) => m.id === params.profile) ?? null

  const [result, { data: prefs }, { data: religions }, { data: communities }] = selected
    ? await Promise.all([
        getProfileMatches(selected.id, { limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
        supabase.from("partner_preferences").select("*").eq("profile_id", selected.id).maybeSingle(),
        supabase.from("ref_religions").select("id, name"),
        supabase.from("ref_communities").select("id, name"),
      ])
    : [null, { data: null }, { data: null }, { data: null }]

  const names = new Map([...(religions ?? []), ...(communities ?? [])].map((r) => [r.id, r.name]))
  const list = (v: string[] | null | undefined, lookup = false) =>
    v && v.length ? v.map((x) => (lookup ? names.get(x) ?? x : x)).join(", ") : null
  const range = (min: number | null, max: number | null, unit: string) =>
    min == null && max == null ? null : `${min ?? "any"}–${max ?? "any"}${unit}`

  const prefRows: [string, string | null][] = prefs
    ? [
        ["Age", range(prefs.age_min, prefs.age_max, " yrs")],
        ["Height", range(prefs.height_min_cm, prefs.height_max_cm, " cm")],
        ["Religion", list(prefs.religion_ids, true)],
        ["Community", list(prefs.community_ids, true)],
        ["Country", list(prefs.countries)],
        ["District", list(prefs.districts)],
        ["Education", list(prefs.education_levels)],
        ["Marital status", list(prefs.marital_statuses)],
        ["Occupation", list(prefs.occupations)],
      ]
    : []
  const setPrefs = prefRows.filter(([, v]) => v)

  const total = result?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const pageHref = (p: number) => `/admin/matches?profile=${selected?.id}&page=${p}`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Match Suggestions</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          Pick a member to see verified profiles ranked against their partner preferences.
        </p>
      </div>

      <form method="GET" className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4 flex flex-col sm:flex-row gap-4 sm:items-end">
        <div className="flex-1">
          <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">Member</label>
          <Select name="profile" defaultValue={selected?.id ?? ""} required>
            <option value="" disabled>Select a verified member…</option>
            {(members ?? []).map((m) => (
              <option key={m.id} value={m.id}>
                {m.public_id} · {[m.first_name, m.last_name].filter(Boolean).join(" ") || "Unnamed"} ({m.gender ?? "gender not set"})
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" className="gap-2">
          <Sparkles className="w-4 h-4" /> Find matches
        </Button>
      </form>

      {selected && result && (
        <>
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4">
            <div className="flex items-center justify-between gap-4 mb-2">
              <h2 className="font-semibold text-[var(--color-primary-text)]">
                {selected.public_id}&rsquo;s partner preferences
              </h2>
              <Link href={`/admin/members/${selected.id}`} className="text-xs text-[var(--color-primary)] underline">
                View profile
              </Link>
            </div>
            {!selected.gender ? (
              <p className="text-sm text-orange-700">This member has no gender set, so no matches can be suggested.</p>
            ) : setPrefs.length === 0 ? (
              <p className="text-sm text-[var(--color-muted-text)]">
                No preferences set. Every match scores 0%, so the list is in profile ID order.
              </p>
            ) : (
              <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm">
                {setPrefs.map(([label, value]) => (
                  <div key={label} className="flex gap-2">
                    <dt className="text-[var(--color-muted-text)]">{label}:</dt>
                    <dd className="text-[var(--color-primary-text)]">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
                <tr>
                  <th className="px-6 py-3">Profile</th>
                  <th className="px-6 py-3">Age / Height</th>
                  <th className="px-6 py-3">Location</th>
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Why</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] align-top">
                {result.matches.map((m) => (
                  <tr key={m.profile_id} className="hover:bg-[var(--color-background)]/50">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={m.photo_object_key ? mediaUrl(m.photo_object_key) : m.gender?.toLowerCase() === "female" ? "/avatar-female.jpg" : "/avatar-male.jpg"}
                          alt=""
                          className="w-10 h-10 rounded-full object-cover object-top bg-gray-100"
                        />
                        <div>
                          <Link href={`/admin/members/${m.profile_id}`} className="font-medium text-[var(--color-primary)] hover:underline">
                            {m.public_id}
                          </Link>
                          <div className="text-xs text-[var(--color-muted-text)]">
                            {[m.first_name, m.last_name].filter(Boolean).join(" ")}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-[var(--color-muted-text)] whitespace-nowrap">
                      {ageOn(m.date_of_birth) ?? "—"} yrs · {m.height_cm ? `${m.height_cm} cm` : "—"}
                    </td>
                    <td className="px-6 py-3 text-[var(--color-muted-text)]">
                      {[m.current_city || m.current_district, m.current_country].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="px-6 py-3">
                      <ScoreBadge score={m.match_score} />
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex flex-wrap gap-1">
                        {m.matched_criteria.map((c) => (
                          <span key={c} className="inline-flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded bg-green-50 text-green-700">
                            <Check className="w-3 h-3" /> {c}
                          </span>
                        ))}
                        {m.different_criteria.map((c) => (
                          <span key={c} className="inline-flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                            <X className="w-3 h-3" /> {c.replace("Preferred ", "")}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
                {result.matches.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-[var(--color-muted-text)]">
                      No eligible profiles. Matches must be verified, active, searchable and of the opposite gender.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {total > PAGE_SIZE && (
            <div className="flex items-center justify-between text-sm text-[var(--color-muted-text)]">
              <span>
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
              </span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={pageHref(page - 1)}>
                    <Button variant="outline" size="sm" className="gap-1"><ChevronLeft className="w-4 h-4" /> Previous</Button>
                  </Link>
                )}
                {page < totalPages && (
                  <Link href={pageHref(page + 1)}>
                    <Button variant="outline" size="sm" className="gap-1">Next <ChevronRight className="w-4 h-4" /></Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 75 ? "bg-green-50 text-green-700 border-green-200"
    : score >= 40 ? "bg-amber-50 text-amber-700 border-amber-200"
    : "bg-gray-50 text-gray-600 border-gray-200"
  return <span className={`inline-block text-xs font-bold px-2 py-1 rounded-full border ${color}`}>{score}%</span>
}
