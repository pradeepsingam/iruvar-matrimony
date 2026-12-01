import Link from "next/link"
import { requirePagePermission } from "@/lib/permissions"
import { createAdminClient } from "@/lib/supabase/admin"

const PERIODS = {
  "30d": { label: "Last 30 days", days: 30 },
  "90d": { label: "Last 90 days", days: 90 },
  "12m": { label: "Last 12 months", days: 365 },
  all: { label: "All time", days: null },
} as const
type PeriodKey = keyof typeof PERIODS

const VERIFICATION_LABELS: Record<string, string> = {
  verified: "Verified",
  admin_pending: "Pending review",
  draft: "Incomplete",
  rejected: "Rejected",
}
const ACCOUNT_LABELS: Record<string, string> = { active: "Active", suspended: "Suspended", deleted: "Deleted" }
const INTEREST_LABELS: Record<string, string> = { pending: "Pending", accepted: "Accepted", declined: "Declined", rejected: "Declined" }

type Row = { label: string; value: number }

function countBy<T>(rows: T[], key: (r: T) => string | null | undefined, labels?: Record<string, string>, fallback = "Not set"): Row[] {
  const m = new Map<string, number>()
  for (const r of rows) {
    const raw = key(r)
    const label = raw ? labels?.[raw] ?? raw : fallback
    m.set(label, (m.get(label) ?? 0) + 1)
  }
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value)
}

function topN(rows: Row[], n: number): Row[] {
  if (rows.length <= n) return rows
  const rest = rows.slice(n - 1).reduce((s, r) => s + r.value, 0)
  return [...rows.slice(0, n - 1), { label: "Other", value: rest }]
}

const pct = (part: number, whole: number) => (whole === 0 ? "—" : `${Math.round((part * 100) / whole)}%`)

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  await requirePagePermission("reports.view")
  const { period } = await searchParams
  return <ReportsContent periodParam={period} />
}

async function ReportsContent({ periodParam }: { periodParam?: string }) {
  const periodKey: PeriodKey = periodParam && periodParam in PERIODS ? (periodParam as PeriodKey) : "30d"
  const period = PERIODS[periodKey]
  const since = period.days ? new Date(Date.now() - period.days * 86_400_000) : null
  const inPeriod = (iso: string | null) => !since || (iso != null && new Date(iso) >= since)

  const supabase = createAdminClient()
  const [{ data: profiles }, { data: interests }, { data: photos }, { count: favourites }, { data: audit }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, gender, verification_status, account_status, current_country, created_at"),
    supabase.from("interests").select("status, created_at"),
    supabase.from("profile_photos").select("profile_id"),
    supabase.from("favourites").select("id", { count: "exact", head: true }),
    supabase
      .from("audit_logs")
      .select("action, created_at")
      .in("action", ["approve_profile", "reject_profile", "suspend_profile", "soft_delete_profile", "hard_delete_profile", "create_member_profile"]),
  ])

  const all = profiles ?? []
  const live = all.filter((p) => p.account_status !== "deleted")
  const newInPeriod = all.filter((p) => inPeriod(p.created_at))
  const verified = live.filter((p) => p.verification_status === "verified").length
  const pending = live.filter((p) => p.verification_status === "admin_pending").length
  const withPhoto = new Set((photos ?? []).map((p) => p.profile_id))
  const livePhotoCount = live.filter((p) => withPhoto.has(p.id)).length

  const periodInterests = (interests ?? []).filter((i) => inPeriod(i.created_at))
  const accepted = periodInterests.filter((i) => i.status === "accepted").length
  const decided = periodInterests.filter((i) => i.status !== "pending" && i.status != null).length

  const adminActivity = countBy(
    (audit ?? []).filter((a) => inPeriod(a.created_at)),
    (a) => a.action,
    {
      approve_profile: "Profiles approved",
      reject_profile: "Profiles rejected",
      suspend_profile: "Profiles suspended",
      soft_delete_profile: "Profiles deleted",
      hard_delete_profile: "Profiles permanently deleted",
      create_member_profile: "Profiles created by admins",
    }
  )

  // Registrations per month for the last 12 months (always 12 for a stable trend)
  const now = new Date()
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + i, 1))
    return { key: d.toISOString().slice(0, 7), label: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }), year: d.getUTCFullYear() }
  })
  const perMonth = new Map<string, number>()
  for (const p of all) {
    const k = p.created_at?.slice(0, 7)
    if (k) perMonth.set(k, (perMonth.get(k) ?? 0) + 1)
  }
  const monthly = months.map((m) => ({ ...m, value: perMonth.get(m.key) ?? 0 }))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Reports</h1>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">Membership, engagement and admin activity at a glance.</p>
        </div>
        <nav aria-label="Report period" className="inline-flex rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5">
          {(Object.keys(PERIODS) as PeriodKey[]).map((k) => (
            <Link
              key={k}
              href={`/admin/reports?period=${k}`}
              aria-current={k === periodKey ? "page" : undefined}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                k === periodKey
                  ? "bg-[var(--color-primary)] text-white"
                  : "text-[var(--color-muted-text)] hover:text-[var(--color-primary)]"
              }`}
            >
              {PERIODS[k].label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Members" value={live.length} note="Excludes deleted profiles" />
        <StatTile label="New registrations" value={newInPeriod.length} note={period.label} />
        <StatTile label="Verified" value={verified} note={`${pct(verified, live.length)} of members`} />
        <StatTile label="Awaiting verification" value={pending} note={pending ? "Needs review" : "All caught up"} href={pending ? "/admin/verification" : undefined} />
        <StatTile label="Interests sent" value={periodInterests.length} note={period.label} />
        <StatTile label="Acceptance rate" value={pct(accepted, decided)} note={decided ? `${accepted} of ${decided} answered` : "No answered interests"} />
        <StatTile label="With a photo" value={pct(livePhotoCount, live.length)} note={`${livePhotoCount} of ${live.length} members`} />
        <StatTile label="Shortlists" value={favourites ?? 0} note="Times members shortlisted a profile" />
      </div>

      <Panel title="New registrations per month" subtitle="Last 12 months">
        <MonthlyColumns data={monthly} />
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Verification status" subtitle="Current, all members">
          <BarList rows={countBy(live, (p) => p.verification_status, VERIFICATION_LABELS)} total={live.length} />
        </Panel>
        <Panel title="Account status" subtitle="Current, including deleted">
          <BarList rows={countBy(all, (p) => p.account_status, ACCOUNT_LABELS)} total={all.length} />
        </Panel>
        <Panel title="Gender" subtitle="Current, all members">
          <BarList rows={countBy(live, (p) => p.gender)} total={live.length} />
        </Panel>
        <Panel title="Country of residence" subtitle="Current, top 6">
          <BarList rows={topN(countBy(live, (p) => p.current_country), 6)} total={live.length} />
        </Panel>
        <Panel title="Interests by status" subtitle={period.label}>
          <BarList rows={countBy(periodInterests, (i) => i.status, INTEREST_LABELS)} total={periodInterests.length} empty="No interests sent in this period." />
        </Panel>
        <Panel title="Admin activity" subtitle={period.label}>
          <BarList rows={adminActivity} total={adminActivity.reduce((s, r) => s + r.value, 0)} showPct={false} empty="No admin actions in this period." />
        </Panel>
      </div>
    </div>
  )
}

function StatTile({ label, value, note, href }: { label: string; value: number | string; note?: string; href?: string }) {
  const body = (
    <div className="h-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4 transition-colors hover:border-[var(--color-primary)]/40">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-text)]">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-[var(--color-primary-text)]">{value}</p>
      {note && <p className="mt-1 text-xs text-[var(--color-muted-text)]">{note}</p>}
    </div>
  )
  return href ? <Link href={href} className="block">{body}</Link> : body
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md">
      <div className="px-5 py-3 border-b border-[var(--color-border)] flex items-baseline justify-between gap-4">
        <h2 className="font-semibold text-[var(--color-primary-text)]">{title}</h2>
        {subtitle && <span className="text-xs text-[var(--color-muted-text)]">{subtitle}</span>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

/** Horizontal magnitude bars, one hue; label and value in text colors. */
function BarList({ rows, total, showPct = true, empty = "No data yet." }: { rows: Row[]; total: number; showPct?: boolean; empty?: string }) {
  if (rows.length === 0 || total === 0) return <p className="text-sm text-[var(--color-muted-text)]">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="group" title={`${r.label}: ${r.value}${showPct ? ` (${pct(r.value, total)})` : ""}`}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-[var(--color-primary-text)]">{r.label}</span>
            <span className="tabular-nums text-[var(--color-muted-text)]">
              <span className="font-semibold text-[var(--color-primary-text)]">{r.value}</span>
              {showPct && <span className="ml-1.5">{pct(r.value, total)}</span>}
            </span>
          </div>
          <div className="h-3 rounded-r bg-[var(--color-background)]">
            <div
              className="h-3 rounded-r bg-[var(--color-primary)] opacity-90 group-hover:opacity-100 transition-opacity"
              style={{ width: `${Math.max((r.value / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Monthly column chart: single series, columns grow from one baseline, values on hover and in a table. */
function MonthlyColumns({ data }: { data: { key: string; label: string; year: number; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const total = data.reduce((s, d) => s + d.value, 0)
  return (
    <div>
      <div className="flex items-end gap-0.5 h-40 border-b border-[var(--color-border)]" role="img" aria-label={`New registrations per month, ${total} in the last 12 months`}>
        {data.map((d) => (
          <div key={d.key} className="group relative flex-1 h-full flex flex-col items-center justify-end">
            <span className={`text-[11px] tabular-nums mb-1 ${d.value ? "text-[var(--color-primary-text)]" : "text-transparent group-hover:text-[var(--color-muted-text)]"}`}>
              {d.value}
            </span>
            <div
              className="w-full max-w-6 rounded-t bg-[var(--color-primary)] opacity-90 group-hover:opacity-100 transition-opacity"
              style={{ height: d.value ? `${(d.value / max) * 85}%` : 0 }}
              title={`${d.label} ${d.year}: ${d.value} registration${d.value === 1 ? "" : "s"}`}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-0.5 mt-1.5">
        {data.map((d, i) => (
          <span key={d.key} className="flex-1 text-center text-[11px] text-[var(--color-muted-text)]">
            {d.label}
            {(i === 0 || d.label === "Jan") && <span className="block text-[10px]">{d.year}</span>}
          </span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs text-[var(--color-primary)] select-none">Show as table</summary>
        <table className="mt-2 text-xs">
          <tbody>
            {data.map((d) => (
              <tr key={d.key}>
                <td className="pr-6 py-0.5 text-[var(--color-muted-text)]">{d.label} {d.year}</td>
                <td className="py-0.5 tabular-nums text-[var(--color-primary-text)]">{d.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
