import Link from "next/link"
import { requirePagePermission } from "@/lib/permissions"
import { createAdminClient } from "@/lib/supabase/admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Filter, ChevronLeft, ChevronRight, ScrollText } from "lucide-react"

const PAGE_SIZE = 50

const ACTION_LABELS: Record<string, string> = {
  approve_profile: "Approved profile",
  reject_profile: "Rejected profile",
  suspend_profile: "Suspended profile",
  create_member_profile: "Created member profile",
  soft_delete_profile: "Deleted profile (soft)",
  hard_delete_profile: "Deleted profile (permanent)",
  feature_on_homepage: "Featured on homepage",
  unfeature_from_homepage: "Removed from homepage",
  create_success_story: "Created success story",
  update_success_story: "Updated success story",
  delete_success_story: "Deleted success story",
  create_admin_user: "Added admin user",
  update_admin_role: "Changed admin role",
  remove_admin_user: "Removed admin user",
  update_site_settings: "Updated settings",
  update_partner_preferences: "Updated partner preferences",
  create: "Created",
  update: "Updated",
  delete: "Deleted",
}

const ENTITY_LABELS: Record<string, string> = {
  profile: "Member profile",
  success_story: "Success story",
  admin_user: "Admin user",
  site_settings: "Settings",
}

const ACTION_TONE: Record<string, string> = {
  delete: "bg-red-50 text-red-700 border-red-200",
  create: "bg-green-50 text-green-700 border-green-200",
  update: "bg-blue-50 text-blue-700 border-blue-200",
  other: "bg-gray-50 text-gray-700 border-gray-200",
}

function tone(action: string) {
  if (/delete|remove|reject|suspend|unfeature/.test(action)) return ACTION_TONE.delete
  if (/create|approve|add|feature/.test(action)) return ACTION_TONE.create
  if (/update|change/.test(action)) return ACTION_TONE.update
  return ACTION_TONE.other
}

function entityLabel(type: string) {
  if (ENTITY_LABELS[type]) return ENTITY_LABELS[type]
  if (type.startsWith("ref_")) return `Form option · ${type.slice(4).replace(/_/g, " ")}`
  return type.replace(/_/g, " ")
}

function formatValue(value: unknown) {
  if (value === null || value === undefined || value === "") return "—"
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

type SearchParams = {
  action?: string
  entity?: string
  role?: string
  from?: string
  to?: string
  page?: string
}

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requirePagePermission("audit.view")
  const params = await searchParams
  const page = Math.max(1, Number(params.page) || 1)
  const supabase = createAdminClient()

  let query = supabase
    .from("audit_logs")
    .select("id, created_at, actor_user_id, actor_role, action, entity_type, entity_id, old_values, new_values", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)

  if (params.action) query = query.eq("action", params.action)
  if (params.entity) query = query.eq("entity_type", params.entity)
  if (params.role) query = query.eq("actor_role", params.role)
  if (params.from) query = query.gte("created_at", `${params.from}T00:00:00Z`)
  if (params.to) query = query.lte("created_at", `${params.to}T23:59:59.999Z`)

  const [{ data: logs, count, error }, { data: facets }] = await Promise.all([
    query,
    supabase.from("audit_logs").select("action, entity_type").limit(5000),
  ])

  const actions = [...new Set((facets ?? []).map((f) => f.action))].sort()
  const entities = [...new Set((facets ?? []).map((f) => f.entity_type))].sort()

  // Resolve actor emails once per distinct actor on this page
  const actorIds = [...new Set((logs ?? []).map((l) => l.actor_user_id).filter(Boolean))] as string[]
  const actorEntries = await Promise.all(
    actorIds.map(async (id) => {
      const { data } = await supabase.auth.admin.getUserById(id)
      return [id, data.user?.email ?? null] as const
    })
  )
  const actorEmails = new Map(actorEntries)

  // Link profile entries to members that still exist
  const profileIds = [
    ...new Set((logs ?? []).filter((l) => l.entity_type === "profile" && l.entity_id).map((l) => l.entity_id)),
  ] as string[]
  const { data: existingProfiles } = profileIds.length
    ? await supabase.from("profiles").select("id, public_id").in("id", profileIds)
    : { data: [] as { id: string; public_id: string }[] }
  const profileLinks = new Map((existingProfiles ?? []).map((p) => [p.id, p.public_id]))

  const total = count ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const hasFilters = Boolean(params.action || params.entity || params.role || params.from || params.to)

  const pageHref = (p: number) => {
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") qs.set(k, v)
    qs.set("page", String(p))
    return `/admin/audit?${qs.toString()}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Audit Logs</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">
          A record of every admin action: who did what, to which record, and what changed.
        </p>
      </div>

      <form method="GET" className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-6 items-end">
        <FilterField label="Action" className="lg:col-span-2">
          <Select name="action" defaultValue={params.action ?? ""}>
            <option value="">All actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>{ACTION_LABELS[a] ?? a}</option>
            ))}
          </Select>
        </FilterField>
        <FilterField label="Record type">
          <Select name="entity" defaultValue={params.entity ?? ""}>
            <option value="">All types</option>
            {entities.map((e) => (
              <option key={e} value={e}>{entityLabel(e)}</option>
            ))}
          </Select>
        </FilterField>
        <FilterField label="Role">
          <Select name="role" defaultValue={params.role ?? ""}>
            <option value="">All roles</option>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </Select>
        </FilterField>
        <FilterField label="From">
          <Input type="date" name="from" defaultValue={params.from} />
        </FilterField>
        <FilterField label="To">
          <Input type="date" name="to" defaultValue={params.to} />
        </FilterField>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6 justify-end">
          {hasFilters && (
            <Link href="/admin/audit">
              <Button type="button" variant="ghost">Clear</Button>
            </Link>
          )}
          <Button type="submit" variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </div>
      </form>

      {error && <p className="text-sm text-red-600">Could not load audit logs: {error.message}</p>}

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-3 whitespace-nowrap">When</th>
              <th className="px-6 py-3">Who</th>
              <th className="px-6 py-3">Action</th>
              <th className="px-6 py-3">Record</th>
              <th className="px-6 py-3">Changes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] align-top">
            {(logs ?? []).map((log) => {
              const oldV = (log.old_values ?? {}) as Record<string, unknown>
              const newV = (log.new_values ?? {}) as Record<string, unknown>
              const fields = [...new Set([...Object.keys(oldV), ...Object.keys(newV)])]
              const publicId = log.entity_id ? profileLinks.get(log.entity_id) : undefined
              const deletedPublicId = typeof oldV.public_id === "string" ? oldV.public_id : undefined
              const created = new Date(log.created_at)

              return (
                <tr key={log.id} className="hover:bg-[var(--color-background)]/50">
                  <td className="px-6 py-3 whitespace-nowrap text-[var(--color-muted-text)]">
                    <div>{created.toLocaleDateString()}</div>
                    <div className="text-xs">{created.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                  </td>
                  <td className="px-6 py-3">
                    <div className="text-[var(--color-primary-text)]">
                      {(log.actor_user_id && actorEmails.get(log.actor_user_id)) || "Unknown"}
                    </div>
                    {log.actor_role && (
                      <div className="text-xs text-[var(--color-muted-text)] capitalize">{log.actor_role.replace("_", " ")}</div>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    <span className={`inline-block text-xs font-semibold px-2 py-1 rounded-full border whitespace-nowrap ${tone(log.action)}`}>
                      {ACTION_LABELS[log.action] ?? log.action}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <div className="text-[var(--color-primary-text)]">{entityLabel(log.entity_type)}</div>
                    {publicId ? (
                      <Link href={`/admin/members/${log.entity_id}`} className="text-xs text-[var(--color-primary)] underline">
                        {publicId}
                      </Link>
                    ) : deletedPublicId ? (
                      <div className="text-xs text-[var(--color-muted-text)]">{deletedPublicId} (deleted)</div>
                    ) : null}
                  </td>
                  <td className="px-6 py-3 min-w-64">
                    {fields.length === 0 ? (
                      <span className="text-[var(--color-muted-text)]">—</span>
                    ) : (
                      <details>
                        <summary className="cursor-pointer text-xs text-[var(--color-primary)] select-none">
                          {fields.length} field{fields.length === 1 ? "" : "s"}
                        </summary>
                        <table className="mt-2 w-full text-xs">
                          <thead>
                            <tr className="text-[var(--color-muted-text)]">
                              <th className="text-left font-medium pr-3 pb-1">Field</th>
                              <th className="text-left font-medium pr-3 pb-1">Before</th>
                              <th className="text-left font-medium pb-1">After</th>
                            </tr>
                          </thead>
                          <tbody>
                            {fields.map((f) => (
                              <tr key={f}>
                                <td className="pr-3 py-0.5 font-medium text-[var(--color-primary-text)]">{f.replace(/_/g, " ")}</td>
                                <td className="pr-3 py-0.5 text-red-700 break-all">{formatValue(oldV[f])}</td>
                                <td className="py-0.5 text-green-700 break-all">{formatValue(newV[f])}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </details>
                    )}
                  </td>
                </tr>
              )
            })}
            {(logs ?? []).length === 0 && !error && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-[var(--color-muted-text)]">
                  <ScrollText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  {hasFilters ? "No entries match these filters." : "No admin actions recorded yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between text-sm text-[var(--color-muted-text)]">
          <span>
            Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={pageHref(page - 1)}>
                <Button variant="outline" size="sm" className="gap-1"><ChevronLeft className="w-4 h-4" /> Previous</Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" className="gap-1" disabled><ChevronLeft className="w-4 h-4" /> Previous</Button>
            )}
            {page < totalPages ? (
              <Link href={pageHref(page + 1)}>
                <Button variant="outline" size="sm" className="gap-1">Next <ChevronRight className="w-4 h-4" /></Button>
              </Link>
            ) : (
              <Button variant="outline" size="sm" className="gap-1" disabled>Next <ChevronRight className="w-4 h-4" /></Button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function FilterField({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">{label}</label>
      {children}
    </div>
  )
}
