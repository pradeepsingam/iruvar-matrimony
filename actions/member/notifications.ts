"use server"

import { getMemberProfile } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function markNotificationRead(notificationId: string) {
  const { user } = await getMemberProfile()
  const supabase = await createClient()

  const { error } = await supabase.from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/member/notifications')
  return { success: true }
}

export async function markAllNotificationsRead() {
  const { user } = await getMemberProfile()
  const supabase = await createClient()

  const { error } = await supabase.from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('user_id', user.id)
    .is('read_at', null)

  if (error) return { error: error.message }
  revalidatePath('/member/notifications')
  return { success: true }
}
