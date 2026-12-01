import { createAdminClient } from "@/lib/supabase/admin"
import { requirePagePermission } from "@/lib/permissions"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { MemberTableActions } from "@/components/admin/member-table-actions"
import { ilikeAny } from "@/lib/search"

export default async function SuspendedProfilesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const auth = await requirePagePermission("members.suspend")

  const supabase = createAdminClient()
  
  let query = supabase.from('profiles').select('id, public_id, first_name, last_name, gender, account_status, verification_status, created_at').eq('account_status', 'suspended').order('updated_at', { ascending: false })

  if (q) {
    const filter = ilikeAny(["first_name", "last_name", "public_id"], q)
    if (filter) query = query.or(filter)
  }

  const { data: members, error } = await query

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Suspended Profiles</h1>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">Review accounts that have been suspended by administrators.</p>
        </div>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-4">
        <form className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-end" method="GET">
          <div className="flex-1 max-w-md">
            <label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1 block">Search</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--color-muted-text)]" />
              <Input name="q" placeholder="Name or Public ID..." className="pl-9" defaultValue={q} />
            </div>
          </div>
          <Button type="submit" variant="outline">Search</Button>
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
              <th className="px-6 py-3">Joined</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {members && members.map(member => (
              <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-mono text-[var(--color-primary-text)]">{member.public_id}</td>
                <td className="px-6 py-4 font-medium text-[var(--color-primary-text)]">{member.first_name} {member.last_name}</td>
                <td className="px-6 py-4 text-[var(--color-muted-text)]">{member.gender}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-sm text-xs font-bold uppercase ${member.verification_status === 'verified' ? 'bg-green-100 text-green-800' : member.verification_status === 'admin_pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                    {member.verification_status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-sm text-xs font-bold uppercase ${member.account_status === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'}`}>
                    {member.account_status}
                  </span>
                </td>
                <td className="px-6 py-4 text-[var(--color-muted-text)]">{new Date(member.created_at).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right">
                  <MemberTableActions
                    profileId={member.id}
                    publicId={member.public_id}
                    memberName={`${member.first_name || ""} ${member.last_name || ""}`.trim()}
                  />
                </td>
              </tr>
            ))}
            {members?.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center text-[var(--color-muted-text)]">
                  No suspended profiles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
