import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { ProfileCard } from "@/components/member/profile-card"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search } from "lucide-react"
import { PROFILE_CARD_FIELDS } from "@/lib/profile-card-select"

type SearchParams = { page?: string; gender?: string; public_id?: string; marital_status?: string; mother_tongue?: string; country?: string; religion?: string }

export default async function SearchDirectoryPage({ searchParams: searchParamsPromise }: { searchParams: Promise<SearchParams> }) {
  const searchParams = await searchParamsPromise
  const { profile } = await requireVerifiedMember()
  const supabase = await createClient()

  // Pagination
  const page = Math.max(1, parseInt(searchParams.page || "1") || 1)
  const pageSize = 12
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  // Start query construction
  // In Supabase, if we want to filter parent table based on inner joins, we use !inner
  let query = supabase.from('profiles').select(PROFILE_CARD_FIELDS, { count: 'exact' })
  .eq('verification_status', 'verified')
  .eq('account_status', 'active')
  .eq('searchable', true)
  .neq('id', profile.id)

  // Opposite gender filtering by default (standard matrimony config)
  const lookingFor = searchParams.gender || (profile.gender === 'Male' ? 'Female' : 'Male')
  if (lookingFor !== 'Any') {
    query = query.eq('gender', lookingFor)
  }

  // Filters
  const publicId = searchParams.public_id?.replace(/[^A-Za-z0-9]/g, "")
  if (publicId) query = query.ilike('public_id', `%${publicId}%`)
  if (searchParams.marital_status) query = query.eq('marital_status', searchParams.marital_status)
  if (searchParams.mother_tongue) query = query.eq('mother_tongue', searchParams.mother_tongue)
  if (searchParams.country) query = query.eq('current_country', searchParams.country)
  if (searchParams.religion) query = query.eq('religion_id', searchParams.religion)
  // More filters can be added similarly

  query = query.order('verified_at', { ascending: false }).range(from, to)

  const { data: results, count } = await query

  // Keep the current filters when paging
  const pageHref = (p: number) => {
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries(searchParams)) if (v && k !== "page") qs.set(k, v)
    qs.set("page", String(p))
    return `?${qs.toString()}`
  }

  // Ref Data for filters
  const [{ data: countries }, { data: religions }] = await Promise.all([
    supabase.from('ref_countries').select('*'),
    supabase.from('ref_religions').select('*')
  ])

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto flex flex-col md:flex-row gap-8">
      
      {/* Search Sidebar */}
      <aside className="w-full md:w-64 shrink-0 space-y-6">
        <form method="GET" className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-5 space-y-4 sticky top-24">
          <h2 className="font-serif font-bold text-lg text-[var(--color-primary-text)] border-b border-[var(--color-border)] pb-2">Filters</h2>
          
          <div>
            <label className="text-xs font-semibold text-[var(--color-muted-text)] block mb-1">Public ID</label>
            <Input name="public_id" placeholder="TB..." defaultValue={searchParams.public_id} />
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--color-muted-text)] block mb-1">Looking for</label>
            <Select name="gender" defaultValue={lookingFor}>
              <option value="Female">Bride (Female)</option>
              <option value="Male">Groom (Male)</option>
              <option value="Any">Any</option>
            </Select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--color-muted-text)] block mb-1">Marital Status</label>
            <Select name="marital_status" defaultValue={searchParams.marital_status || ""}>
              <option value="">Any</option>
              <option value="Never Married">Never Married</option>
              <option value="Divorced">Divorced</option>
              <option value="Widowed">Widowed</option>
            </Select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--color-muted-text)] block mb-1">Country</label>
            <Select name="country" defaultValue={searchParams.country || ""}>
              <option value="">Any</option>
              {countries?.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </Select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[var(--color-muted-text)] block mb-1">Religion</label>
            <Select name="religion" defaultValue={searchParams.religion || ""}>
              <option value="">Any</option>
              {religions?.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </Select>
          </div>

          <Button type="submit" className="w-full gap-2 mt-4"><Search className="w-4 h-4" /> Apply Filters</Button>
        </form>
      </aside>

      {/* Results Grid */}
      <main className="flex-1 space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-[var(--color-border)]">
          <h1 className="text-2xl font-serif font-bold text-[var(--color-primary)]">Member Directory</h1>
          <p className="text-sm text-[var(--color-muted-text)]">{count || 0} profiles found</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results && results.length > 0 ? results.map(profile => (
            <ProfileCard key={profile.id} profile={profile} />
          )) : (
            <div className="col-span-full py-16 text-center text-[var(--color-muted-text)]">
              No verified profiles found matching your search criteria.
            </div>
          )}
        </div>

        {/* Basic Pagination */}
        {count && count > pageSize && (
          <div className="flex justify-center pt-8 gap-2">
            {page > 1 && (
              <a href={pageHref(page - 1)}><Button variant="outline">Previous</Button></a>
            )}
            {page * pageSize < count && (
              <a href={pageHref(page + 1)}><Button variant="outline">Next</Button></a>
            )}
          </div>
        )}
      </main>

    </div>
  )
}
