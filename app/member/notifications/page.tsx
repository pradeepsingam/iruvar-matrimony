
import { T } from "@/components/i18n/language-provider";
import { getMemberProfile } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { Bell } from "lucide-react"
import { NotificationItem, MarkAllReadButton } from "@/components/member/notification-item"

export default async function NotificationsPage() {
  const { user } = await getMemberProfile()
  const supabase = await createClient()

  const { data: notifications } = await supabase.from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  const unreadCount = notifications?.filter(n => !n.read_at).length || 0

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-end border-b border-[var(--color-border)] pb-6">
        <div>
          <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)] flex items-center gap-2">
            <Bell className="w-6 h-6" /><T>{" Notifications"}</T></h1>
          <p className="text-[var(--color-primary-text)] mt-2"><T>{"Important updates regarding your profile and matches."}</T></p>
        </div>
        {unreadCount > 0 && <MarkAllReadButton />}
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md overflow-hidden">
        {notifications && notifications.length > 0 ? notifications.map((notif: any) => (
          <NotificationItem key={notif.id} notification={notif} />
        )) : (
          <div className="p-12 text-center text-[var(--color-muted-text)]"><T>{"You have no notifications."}</T></div>
        )}
      </div>
    </div>
  )
}
