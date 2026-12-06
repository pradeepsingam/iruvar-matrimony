"use server"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
const schema = z.object({ match_emails: z.boolean(), interest_emails: z.boolean() })
export async function saveEmailPreferences(input: { match_emails: boolean; interest_emails: boolean }) {
  const parsed = schema.safeParse(input)
  if (!parsed.success) return { error: "Invalid notification preferences" }
  const db = await createClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return { error: "Please sign in again" }
  const { error } = await db.from("member_notification_preferences").upsert({ user_id: user.id, ...parsed.data, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
  if (error) return { error: "Could not save notification preferences. Please try again." }
  revalidatePath("/member/settings")
  return { success: true }
}
