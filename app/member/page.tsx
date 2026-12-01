import { redirect } from "next/navigation"
import { getAdminRole } from "@/lib/permissions"
import { createClient } from "@/lib/supabase/server"

export default async function MemberIndex() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user) {
    const adminRole = await getAdminRole(user.id)
    if (adminRole && adminRole !== 'member') {
      redirect("/admin/dashboard")
    }
  }

  redirect("/member/dashboard")
}
