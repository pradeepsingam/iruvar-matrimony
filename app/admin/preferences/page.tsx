import Link from "next/link"
import { requirePagePermission } from "@/lib/permissions"
import { createAdminClient } from "@/lib/supabase/admin"
import { ilikeAny } from "@/lib/search"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Search, Pencil } from "lucide-react"

type Prefs = {
  age_min: number | null
  age_max: number | null
  height_min_cm: number | null
  height_max_cm: number | null
  religion_ids: string[] | null
  community_ids: string[] | null
  mother_tongues: string[] | null
  countries: string[] | null
}

const range = (min: number | null, max: number | null, unit = "") =>
  min == null && max == null ? null : `${min ?? "any"}–${max ?? "any"}${unit}`

const names = (ids: string[] | null, lookup: Map<string, string>) =>
  ids && ids.length ? ids.map((id) => lookup.get(id) ?? "Unknown").join(", ") : null

const list = (v: string[] | null) => (v && v.length ? v.join(", ") : null)

export default async function AdminPreferencesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  await requirePagePermission("members.edit")
  const { q, status } = await searchParams
  const supabase = createAdminClient()

  let query = supabase
    .from("profiles")
    .select("id, public_id, first_name, last_name, gender, verification_status, partner_preferences(age_min, age_max, height_min_cm, height_max_cm, religion_ids, community_ids, mother_tongues, countries)")
    .neq("account_status", "deleted")
    .order("public_id")
  const filter = q ? ilikeAny(["first_name", "last_name", "public_id"], q) : null
  if (filter) query = query.or(filter)

  const [{ data: profiles, error }, { data: religions }, { data: communities }] = await Promise.all([
    query,
    supabase.from("ref_religions").select("id, name"),
    supabase.from("ref_communities").select("id, name"),
  ])
  const religionNames = new Map((religions ?? []).map((r) => [r.id, r.name]))
  const communityNames = new Map((communities ?? []).map((c) => [c.id, c.name]))

  const rows = (profiles ?? []).map((p) => {
    const prefs = (Array.isArray(p.partner_preferences) ? p.partner_preferences[0] : p.partner_preferences) as Prefs | null
    return { ...p, prefs }
  })
  const visible = rows.filter((r) => (status === "set" ? r.prefs : status === "missing" ? !r.prefs : true))
  const missing = rows.filter((r) => !r.prefs).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Partner Preferences</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          See what each member is looking for, and set preferences on a member&rsquo;s behalf.
          {missing > 0 && ` ${missing} member${missing === 1 ? " has" : "s have"} not set any yet.`}
        </p>
      </div>

      <form method="GET" className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4 flex flex-col sm:flex-row gap-4 sm:items-end">
        <div className="flex-1">
          <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">Search</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--color-muted-text)]" />
            <Input name="q" placeholder="Name or Public ID..." className="pl-9" defaultValue={q} />
          </div>
        </div>
        <div className="sm:w-52">
          <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">Preferences</label>
          <Select name="status" defaultValue={status ?? ""}>
            <option value="">All members</option>
            <option value="set">Preferences set</option>
            <option value="missing">Not set yet</option>
          </Select>
        </div>
        <Button type="submit" variant="outline">Filter</Button>
      </form>

      {error && <p className="text-sm text-red-600">Could not load members: {error.message}</p>}

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-3">Member</th>
              <th className="px-6 py-3">Age</th>
              <th className="px-6 py-3">Height</th>
              <th className="px-6 py-3">Religion / Community</th>
              <th className="px-6 py-3">Countries</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] align-top">
            {visible.map((r) => {
              const p = r.prefs
              const faith = [names(p?.religion_ids ?? null, religionNames), names(p?.community_ids ?? null, communityNames)].filter(Boolean).join(" · ")
              return (
                <tr key={r.id} className="hover:bg-[var(--color-background)]/50">
                  <td className="px-6 py-3">
                    <Link href={`/admin/members/${r.id}`} className="font-medium text-[var(--color-primary)] hover:underline">{r.public_id}</Link>
                    <div className="text-xs text-[var(--color-muted-text)]">
                      {[r.first_name, r.last_name].filter(Boolean).join(" ") || "Unnamed"}
                      {r.gender && ` · ${r.gender}`}
                    </div>
                  </td>
                  {p ? (
                    <>
                      <td className="px-6 py-3 whitespace-nowrap">{range(p.age_min, p.age_max, " yrs") ?? <Any />}</td>
                      <td className="px-6 py-3 whitespace-nowrap">{range(p.height_min_cm, p.height_max_cm, " cm") ?? <Any />}</td>
                      <td className="px-6 py-3">{faith || <Any />}</td>
                      <td className="px-6 py-3">{list(p.countries) ?? <Any />}</td>
                    </>
                  ) : (
                    <td colSpan={4} className="px-6 py-3">
                      <span className="text-xs font-semibold px-2 py-1 rounded-full border bg-amber-50 text-amber-700 border-amber-200">Not set</span>
                    </td>
                  )}
                  <td className="px-6 py-3 text-right">
                    <Link href={`/admin/preferences/${r.id}`}>
                      <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs gap-1">
                        <Pencil className="w-3.5 h-3.5" /> {p ? "Edit" : "Set"}
                      </Button>
                    </Link>
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && !error && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-[var(--color-muted-text)]">No members match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Any() {
  return <span className="text-[var(--color-muted-text)]">Any</span>
}
