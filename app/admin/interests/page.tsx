import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/permissions"
import Link from "next/link"
import { InterestAdminActions } from "@/components/admin/interest-actions"

export default async function AdminInterestsPage() {
  const auth = await requireAdmin()
  if (!auth) return null

  const supabase = createAdminClient()
  
  const { data: interests } = await supabase.from('interests')
    .select(`
      id, status, admin_status, created_at,
      sender:profiles!sender_profile_id(id, public_id, first_name, last_name, profile_private(contact_email, phone)),
      receiver:profiles!receiver_profile_id(id, public_id, first_name, last_name, profile_private(contact_email, phone))
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Interests Management</h1>
        <p className="text-sm text-[var(--color-muted-text)] mt-1">Review and facilitate connections securely.</p>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-[var(--color-muted-text)] uppercase text-xs font-semibold">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Sender</th>
              <th className="px-4 py-3">Receiver</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions & Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {interests && interests.map((interest: any) => (
              <tr key={interest.id} className="hover:bg-gray-50">
                <td className="px-4 py-4 text-xs whitespace-nowrap text-[var(--color-muted-text)]">
                  {new Date(interest.created_at).toLocaleString()}
                </td>
                
                <td className="px-4 py-4">
                  <Link href={`/admin/members/${interest.sender.id}`} className="font-medium text-[var(--color-primary)] hover:underline">
                    {interest.sender.first_name} {interest.sender.last_name} ({interest.sender.public_id})
                  </Link>
                  <div className="text-xs text-[var(--color-muted-text)] mt-1">
                    {interest.sender.profile_private?.[0]?.phone || 'No phone'}
                  </div>
                </td>
                
                <td className="px-4 py-4">
                  <Link href={`/admin/members/${interest.receiver.id}`} className="font-medium text-[var(--color-primary)] hover:underline">
                    {interest.receiver.first_name} {interest.receiver.last_name} ({interest.receiver.public_id})
                  </Link>
                  <div className="text-xs text-[var(--color-muted-text)] mt-1">
                    {interest.receiver.profile_private?.[0]?.phone || 'No phone'}
                  </div>
                </td>
                
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-sm text-xs font-bold uppercase ${
                    interest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    interest.status === 'contacted' ? 'bg-blue-100 text-blue-800' :
                    interest.status === 'accepted' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {interest.status}
                  </span>
                </td>
                
                <td className="px-4 py-4">
                  <InterestAdminActions 
                    interestId={interest.id} 
                    currentStatus={interest.status} 
                    currentAdminNotes={interest.admin_status || ""} 
                  />
                </td>
              </tr>
            ))}
            {(!interests || interests.length === 0) && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-[var(--color-muted-text)]">
                  No interests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
