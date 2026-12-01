import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin, roleHasPermission } from "@/lib/permissions"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Search, Plus, Filter, Sparkles } from "lucide-react"
import { getFeaturedProfileIds } from "@/lib/featured-profiles"
import { HomepageToggle } from "@/components/admin/homepage-toggle"
import { MemberTableActions } from "@/components/admin/member-table-actions"
import { ilikeAny } from "@/lib/search"

export default async function MembersDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>
}) {
  const auth = await requireAdmin()
  if (!auth) return null

  const resolvedParams = await searchParams
  const supabase = createAdminClient()

  // Retrieve list of profiles designated for homepage showcase
  const featuredProfileIds = await getFeaturedProfileIds()
  
  let query = supabase
    .from("profiles")
    .select("id, public_id, first_name, last_name, gender, account_status, verification_status, created_at")
    .order("created_at", { ascending: false })

  if (resolvedParams.q) {
    const filter = ilikeAny(["first_name", "last_name", "public_id"], resolvedParams.q)
    if (filter) query = query.or(filter)
  }
  
  if (resolvedParams.status && resolvedParams.status !== "all") {
    if (resolvedParams.status === "featured") {
      query = query.in(
        "id",
        featuredProfileIds.length > 0 ? featuredProfileIds : ["00000000-0000-0000-0000-000000000000"]
      )
    } else if (resolvedParams.status === "verified" || resolvedParams.status === "admin_pending") {
      query = query.eq("verification_status", resolvedParams.status)
    } else {
      query = query.eq("account_status", resolvedParams.status)
    }
  }

  const { data: members, error } = await query

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">
            Members Directory
          </h1>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">
            Manage registered profiles and configure which members are featured on the homepage.
          </p>
        </div>
        {roleHasPermission(auth.role, "members.create") && (
          <Link href="/admin/members/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Create Member
            </Button>
          </Link>
        )}
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4 flex gap-4">
        <form className="flex-1 flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-end" method="GET">
          <div className="flex-1">
            <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">
              Search
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--color-muted-text)]" />
              <Input
                name="q"
                placeholder="Name or Public ID..."
                className="pl-9"
                defaultValue={resolvedParams.q}
              />
            </div>
          </div>
          <div className="w-full sm:w-52">
            <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">
              Status Filter
            </label>
            <Select name="status" defaultValue={resolvedParams.status || "all"}>
              <option value="all">All Members</option>
              <option value="featured">✨ Homepage Featured ({featuredProfileIds.length})</option>
              <option value="verified">Verified Only</option>
              <option value="admin_pending">Pending Verification</option>
              <option value="suspended">Suspended</option>
              <option value="deleted">Deleted</option>
            </Select>
          </div>
          <Button type="submit" variant="outline" className="gap-2">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </form>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
            <tr>
              <th className="px-6 py-3">Public ID</th>
              <th className="px-6 py-3">Name</th>
              <th className="px-6 py-3">Gender</th>
              <th className="px-6 py-3">Ver. Status</th>
              <th className="px-6 py-3">Acc. Status</th>
              <th className="px-6 py-3">Homepage</th>
              <th className="px-6 py-3">Joined</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {members &&
              members.map((member) => {
                const isFeatured = featuredProfileIds.includes(member.id)

                return (
                  <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-[var(--color-primary-text)]">
                      {member.public_id}
                    </td>
                    <td className="px-6 py-4 font-medium text-[var(--color-primary-text)]">
                      {member.first_name || "—"} {member.last_name || ""}
                    </td>
                    <td className="px-6 py-4 text-[var(--color-muted-text)]">{member.gender || "—"}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-sm text-xs font-bold uppercase ${
                          member.verification_status === "verified"
                            ? "bg-green-100 text-green-800"
                            : member.verification_status === "admin_pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {member.verification_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-sm text-xs font-bold uppercase ${
                          member.account_status === "active"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {member.account_status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <HomepageToggle profileId={member.id} initialFeatured={isFeatured} />
                    </td>
                    <td className="px-6 py-4 text-[var(--color-muted-text)]">
                      {new Date(member.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <MemberTableActions
                        canDelete={roleHasPermission(auth.role, "members.delete")}
                        profileId={member.id}
                        publicId={member.public_id}
                        memberName={`${member.first_name || ""} ${member.last_name || ""}`.trim()}
                      />
                    </td>
                  </tr>
                )
              })}
            {members?.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-[var(--color-muted-text)]">
                  No members found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
