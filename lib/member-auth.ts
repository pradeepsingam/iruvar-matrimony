import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function getMemberProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")
  
  // Check if user is an admin and redirect to admin dashboard
  const { data: adminData } = await supabase.from('admin_users').select('role').eq('id', user.id).single()
  if (adminData && adminData.role !== 'member') {
    redirect("/admin/dashboard")
  }
  
  const { data: profile } = await supabase.from('profiles').select('*').eq('owner_user_id', user.id).single()
  
  if (!profile || profile.registration_status !== 'completed') {
    redirect("/onboarding")
  }
  
  const isRestricted = profile.verification_status !== 'verified' || profile.account_status !== 'active'
  
  return { user, profile, isRestricted }
}

export async function requireVerifiedMember() {
  const auth = await getMemberProfile()
  if (auth.isRestricted) {
    redirect("/member/pending")
  }
  return auth
}
