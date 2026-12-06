"use server"

import { createClient } from "@/lib/supabase/server"
import { loginSchema, registerSchema, verifyEmailSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema } from "@/schemas/auth"
import { verifyTurnstile } from "@/lib/turnstile"
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { getSiteSettings } from "@/lib/settings"

export async function loginAction(formData: FormData) {
  const supabase = await createClient()
  
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  
  const parsed = loginSchema.safeParse({ email, password })
  if (!parsed.success) {
    return { error: "Invalid form data" }
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    return { error: error.message }
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    const { data: adminData } = await supabase.from('admin_users').select('role').eq('id', user.id).single()
    if (adminData && adminData.role !== 'member') {
      return { success: true, isAdmin: true }
    }
  }

  return { success: true, isAdmin: false }
}

export async function registerAction(formData: FormData) {
  const email = (formData.get('email') as string)?.trim()
  const password = formData.get('password') as string
  const turnstileToken = formData.get('cf-turnstile-response') as string
  const profileCreatedFor = (formData.get('profile_created_for') as string)?.trim() || null
  const gender = (formData.get('gender') as string)?.trim() || null

  const settings = await getSiteSettings()
  if (!settings.registrations_open) return { error: settings.registrations_closed_message }
  
  const isHuman = await verifyTurnstile(turnstileToken)
  if (!isHuman) return { error: "Security check failed. Please try again." }
  
  const parsed = registerSchema.safeParse({ email, password })
  if (!parsed.success) {
    return { error: "Invalid form data" }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { profile_created_for: profileCreatedFor, gender } },
  })
  if (error) return { error: error.message }
  // Confirmation must be enabled on the Auth project. Never silently bypass OTP.
  if (data.session) {
    await supabase.auth.signOut({ scope: "local" })
    return { error: "Email confirmation is not enabled. Please contact support." }
  }
  return { success: true, email: parsed.data.email }
}

export async function verifyEmailOtpAction(formData: FormData) {
  const supabase = await createClient()
  
  const email = (formData.get('email') as string)?.trim()
  const otp = (formData.get('otp') as string)?.trim()
  
  const parsed = verifyEmailSchema.safeParse({ email, otp })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid OTP format" }
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.otp,
    type: 'signup',
  })

  if (error) {
    return { error: error.message }
  }

  if (!data.user || !data.session) return { error: 'Your verification session could not be started. Please try again.' }

  // OTP is valid. Now we must ensure the draft profile exists.
  if (data.user) {
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('id, profile_created_for, gender')
      .eq('owner_user_id', data.user.id)
      .single()
      
    const userMeta = data.user.user_metadata || {}
    // If no profile exists, create a draft
    if (profileError && profileError.code === 'PGRST116') {
      const { error: draftError } = await supabase.from('profiles').insert({
        owner_user_id: data.user.id,
        profile_created_for: userMeta.profile_created_for || null,
        gender: userMeta.gender || null,
        registration_status: 'draft',
        verification_status: 'draft',
        account_status: 'active'
      })
      if (draftError) return { error: 'Your email is verified, but your profile could not be created. Please contact support.' }
    } else if (profileError) {
      return { error: 'Your email is verified, but your profile could not be loaded. Please contact support.' }
    } else if (existingProfile && (userMeta.profile_created_for || userMeta.gender)) {
      const { error: updateError } = await supabase.from('profiles').update({
        profile_created_for: existingProfile.profile_created_for || userMeta.profile_created_for || null,
        gender: existingProfile.gender || userMeta.gender || null,
      }).eq('id', existingProfile.id)
      if (updateError) return { error: 'Your email is verified, but your profile could not be updated. Please contact support.' }
    }
  }

  return { success: true }
}

export async function resendOtpAction(email: string) {
  const parsed = forgotPasswordSchema.safeParse({ email: email.trim() })
  if (!parsed.success) return { error: "Please enter a valid email address." }
  const supabase = await createClient()
  // Native resend preserves signup semantics, expiry, and server-side rate limits.
  const { error } = await supabase.auth.resend({ type: "signup", email: parsed.data.email })
  if (error) return { error: error.message }
  return { success: true }
}

export async function forgotPasswordAction(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string
  const turnstileToken = formData.get('cf-turnstile-response') as string
  
  const isHuman = await verifyTurnstile(turnstileToken)
  if (!isHuman) return { error: "Security check failed. Please try again." }
  
  const parsed = forgotPasswordSchema.safeParse({ email })
  if (!parsed.success) {
    return { error: "Invalid email" }
  }

  // Using a callback URL here for password reset
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/api/auth/callback?next=/reset-password`,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function resetPasswordAction(formData: FormData) {
  const supabase = await createClient()
  const password = formData.get('password') as string
  
  const parsed = resetPasswordSchema.safeParse({ password })
  if (!parsed.success) {
    return { error: "Invalid password format" }
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function changePasswordAction(input: {
  current_password: string
  new_password: string
  confirm_password: string
}) {
  const parsed = changePasswordSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid password" }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user?.email) return { error: "Please sign in again to change your password." }

  // Check the current password on a throwaway client so the user's session cookies aren't touched
  const verifier = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )
  const { error: verifyError } = await verifier.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current_password,
  })
  if (verifyError) return { error: "Your current password is incorrect." }
  await verifier.auth.signOut({ scope: "local" })

  const { error } = await supabase.auth.updateUser({ password: parsed.data.new_password })
  if (error) return { error: error.message }

  return { success: true }
}

export async function logoutAction() {
  const supabase = await createClient()
  await supabase.auth.signOut()
}
