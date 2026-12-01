import { createAdminClient } from "@/lib/supabase/admin"
import { Users, UserCheck, Heart, TrendingUp } from "lucide-react"
import Link from "next/link"

export default async function AdminDashboard() {
  const supabase = createAdminClient()

  // 1. Total Members
  const { count: totalMembers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('account_status', 'active')
    .eq('verification_status', 'verified')
    
  // 2. Pending Verification
  const { count: pendingCount, data: pendingProfiles } = await supabase
    .from('profiles')
    .select('id, public_id, first_name, last_name, created_at, gender', { count: 'exact' })
    .eq('verification_status', 'admin_pending')
    .order('created_at', { ascending: false })
    .limit(5)

  // 3. New Registrations (last 7 days)
  const lastWeek = new Date()
  lastWeek.setDate(lastWeek.getDate() - 7)
  const { count: newRegistrations } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', lastWeek.toISOString())

  // 4. New Interests (last 7 days)
  const { count: newInterests, data: recentInterests } = await supabase
    .from('interests')
    .select('id, status, created_at, sender_profile_id, receiver_profile_id', { count: 'exact' })
    .gte('created_at', lastWeek.toISOString())
    .order('created_at', { ascending: false })
    .limit(5)
    
  // 5. Recently Activated
  const { data: recentActivated } = await supabase
    .from('profiles')
    .select('id, public_id, first_name, last_name, verified_at')
    .eq('verification_status', 'verified')
    .not('verified_at', 'is', null)
    .order('verified_at', { ascending: false })
    .limit(5)
    
  // 6. Suspended Members
  const { data: suspendedMembers } = await supabase
    .from('profiles')
    .select('id, public_id, first_name, last_name, updated_at')
    .eq('account_status', 'suspended')
    .order('updated_at', { ascending: false })
    .limit(5)

  const stats = [
    { name: 'Total Verified Members', value: totalMembers || 0, icon: Users },
    { name: 'Pending Verification', value: pendingCount || 0, icon: UserCheck },
    { name: 'New Registrations (7d)', value: newRegistrations || 0, icon: TrendingUp },
    { name: 'New Interests (7d)', value: newInterests || 0, icon: Heart },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Admin Dashboard</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">Overview of Iruvar operations.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="p-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md flex items-center gap-4">
            <div className="p-3 bg-red-50 text-[var(--color-primary)] rounded-full">
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--color-muted-text)]">{stat.name}</p>
              <p className="text-2xl font-bold text-[var(--color-primary-text)]">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Pending Verification */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-background)] flex justify-between items-center">
            <h3 className="font-semibold text-[var(--color-primary-text)]">Profiles Awaiting Verification</h3>
            <Link href="/admin/verification" className="text-xs text-[var(--color-primary)] hover:underline font-medium">View all</Link>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {pendingProfiles && pendingProfiles.length > 0 ? pendingProfiles.map((p) => (
              <div key={p.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-[var(--color-primary-text)]">{p.first_name} {p.last_name}</p>
                  <p className="text-xs text-[var(--color-muted-text)]">{p.public_id} • {p.gender}</p>
                </div>
                <div className="text-xs text-[var(--color-muted-text)]">
                  {new Date(p.created_at).toLocaleDateString()}
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-sm text-[var(--color-muted-text)]">No pending profiles.</div>
            )}
          </div>
        </div>

        {/* Recent Interests */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-background)] flex justify-between items-center">
            <h3 className="font-semibold text-[var(--color-primary-text)]">Recent Interests</h3>
            <Link href="/admin/interests" className="text-xs text-[var(--color-primary)] hover:underline font-medium">View all</Link>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {recentInterests && recentInterests.length > 0 ? recentInterests.map((i) => (
              <div key={i.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-[var(--color-primary-text)]">Interest Sent</p>
                  <p className="text-xs text-[var(--color-muted-text)]">Status: {i.status}</p>
                </div>
                <div className="text-xs text-[var(--color-muted-text)]">
                  {new Date(i.created_at).toLocaleDateString()}
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-sm text-[var(--color-muted-text)]">No recent interests.</div>
            )}
          </div>
        </div>

        {/* Recently Activated */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-background)] flex justify-between items-center">
            <h3 className="font-semibold text-[var(--color-primary-text)]">Recently Activated</h3>
            <Link href="/admin/members" className="text-xs text-[var(--color-primary)] hover:underline font-medium">View all</Link>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {recentActivated && recentActivated.length > 0 ? recentActivated.map((p) => (
              <div key={p.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-[var(--color-primary-text)]">{p.first_name} {p.last_name}</p>
                  <p className="text-xs text-[var(--color-muted-text)]">{p.public_id}</p>
                </div>
                <div className="text-xs text-[var(--color-muted-text)]">
                  {p.verified_at ? new Date(p.verified_at).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-sm text-[var(--color-muted-text)]">No recent activations.</div>
            )}
          </div>
        </div>

        {/* Suspended Members */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-hidden">
          <div className="px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-background)] flex justify-between items-center">
            <h3 className="font-semibold text-[var(--color-primary-text)]">Suspended Members</h3>
            <Link href="/admin/suspended" className="text-xs text-[var(--color-primary)] hover:underline font-medium">View all</Link>
          </div>
          <div className="divide-y divide-[var(--color-border)]">
            {suspendedMembers && suspendedMembers.length > 0 ? suspendedMembers.map((p) => (
              <div key={p.id} className="p-4 flex justify-between items-center hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-red-700">{p.first_name} {p.last_name}</p>
                  <p className="text-xs text-[var(--color-muted-text)]">{p.public_id}</p>
                </div>
                <div className="text-xs text-[var(--color-muted-text)]">
                  {new Date(p.updated_at).toLocaleDateString()}
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-sm text-[var(--color-muted-text)]">No suspended profiles.</div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
