"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin, requirePermission } from "@/lib/permissions"
import { revalidatePath } from "next/cache"
import { getFeaturedProfileIds, setProfileHomepageStatus, isProfileFeatured } from "@/lib/featured-profiles"
import { deleteFromR2 } from "@/lib/r2"
import { sendEmail } from "@/lib/email"
import { profileApprovedEmailHtml } from "@/lib/email-templates"

export async function approveProfile(profileId: string, notes: string) {
  const auth = await requireAdmin()
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()

  // Get current state for history
  const { data: oldProfile } = await supabase.from('profiles').select('verification_status, account_status, searchable').eq('id', profileId).single()

  const { error } = await supabase.from('profiles').update({
    verification_status: 'verified',
    account_status: 'active',
    searchable: true,
    verified_at: new Date().toISOString(),
    verified_by: auth.user.id
  }).eq('id', profileId)

  if (error) return { error: error.message }

  const newStatus = { verification_status: 'verified', account_status: 'active', searchable: true }

  await Promise.all([
    supabase.from('verification_reviews').insert({
      profile_id: profileId,
      reviewed_by: auth.user.id,
      decision: 'approved',
      review_notes: notes
    }),
    supabase.from('profile_status_history').insert({
      profile_id: profileId,
      changed_by: auth.user.id,
      old_status: oldProfile,
      new_status: newStatus,
      reason: notes
    }),
    supabase.from('audit_logs').insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: 'approve_profile',
      entity_type: 'profile',
      entity_id: profileId,
      new_values: newStatus
    })
  ])

  // Tell the member their profile is live (approval succeeds even if the email fails)
  await sendApprovalEmail(profileId)

  revalidatePath('/admin/members')
  revalidatePath(`/admin/members/${profileId}`)
  revalidatePath('/admin/verification')
  return { success: true }
}

async function sendApprovalEmail(profileId: string) {
  try {
    const supabase = createAdminClient()
    const { data: profile } = await supabase
      .from('profiles')
      .select('public_id, first_name, owner_user_id, profile_private(contact_email)')
      .eq('id', profileId)
      .single()
    if (!profile) return

    let to: string | null = null
    if (profile.owner_user_id) {
      const { data } = await supabase.auth.admin.getUserById(profile.owner_user_id)
      to = data.user?.email ?? null
    }
    if (!to) {
      const priv = Array.isArray(profile.profile_private) ? profile.profile_private[0] : profile.profile_private
      to = (priv as { contact_email?: string | null } | null)?.contact_email ?? null
    }
    if (!to) return

    const res = await sendEmail({
      to,
      subject: 'Your profile is approved - Iruvar',
      html: profileApprovedEmailHtml({ firstName: profile.first_name, publicId: profile.public_id }),
      type: 'profile_approved',
      relatedEntityId: profileId,
    })
    if (res.error) console.error('Failed to send approval email:', res.error)
  } catch (err) {
    console.error('Failed to send approval email:', err)
  }
}

export async function rejectProfile(profileId: string, reason: string) {
  const auth = await requireAdmin()
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()
  const { data: oldProfile } = await supabase.from('profiles').select('verification_status').eq('id', profileId).single()

  const { error } = await supabase.from('profiles').update({
    verification_status: 'rejected',
    searchable: false
  }).eq('id', profileId)

  if (error) return { error: error.message }

  await Promise.all([
    supabase.from('verification_reviews').insert({
      profile_id: profileId,
      reviewed_by: auth.user.id,
      decision: 'rejected',
      reason: reason
    }),
    supabase.from('audit_logs').insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: 'reject_profile',
      entity_type: 'profile',
      entity_id: profileId,
      new_values: { verification_status: 'rejected' }
    })
  ])

  revalidatePath('/admin/members')
  revalidatePath(`/admin/members/${profileId}`)
  revalidatePath('/admin/verification')
  return { success: true }
}

export async function suspendProfile(profileId: string, reason: string) {
  const auth = await requirePermission("members.suspend")
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()
  const { data: oldProfile } = await supabase.from('profiles').select('account_status, searchable').eq('id', profileId).single()

  const { error } = await supabase.from('profiles').update({
    account_status: 'suspended',
    searchable: false
  }).eq('id', profileId)

  if (error) return { error: error.message }

  await Promise.all([
    supabase.from('profile_status_history').insert({
      profile_id: profileId,
      changed_by: auth.user.id,
      old_status: oldProfile,
      new_status: { account_status: 'suspended', searchable: false },
      reason: reason
    }),
    supabase.from('audit_logs').insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: 'suspend_profile',
      entity_type: 'profile',
      entity_id: profileId,
      new_values: { account_status: 'suspended' }
    })
  ])

  revalidatePath('/admin/members')
  revalidatePath(`/admin/members/${profileId}`)
  revalidatePath('/admin/suspended')
  return { success: true }
}

export async function addAdminNote(profileId: string, note: string) {
  const auth = await requireAdmin()
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()

  const { error } = await supabase.from('admin_notes').insert({
    profile_id: profileId,
    admin_id: auth.user.id,
    note: note
  })

  if (error) return { error: error.message }

  revalidatePath(`/admin/members/${profileId}`)
  return { success: true }
}

export async function createAdminProfile(data: any) {
  const auth = await requirePermission("members.create")
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()
  
  // Insert profile with owner_user_id = NULL
  const { data: profile, error } = await supabase.from('profiles').insert({
    created_by_admin_id: auth.user.id,
    first_name: data.first_name,
    last_name: data.last_name,
    gender: data.gender,
    account_status: 'active',
    verification_status: 'verified',
    searchable: true,
    verified_at: new Date().toISOString(),
    verified_by: auth.user.id,
    registration_status: 'completed'
  }).select('id').single()

  if (error) return { error: error.message }

  await supabase.from('audit_logs').insert({
    actor_user_id: auth.user.id,
    actor_role: auth.role,
    action: 'create_member_profile',
    entity_type: 'profile',
    entity_id: profile.id
  })

  revalidatePath('/admin/members')
  revalidatePath('/admin/created')
  return { success: true, profileId: profile.id }
}

export async function softDeleteProfile(profileId: string, reason: string) {
  const auth = await requirePermission("members.delete")
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()
  const { data: oldProfile } = await supabase.from('profiles').select('account_status, searchable').eq('id', profileId).single()

  const { error } = await supabase.from('profiles').update({
    account_status: 'deleted',
    searchable: false,
    deleted_at: new Date().toISOString()
  }).eq('id', profileId)

  if (error) return { error: error.message }

  await Promise.all([
    supabase.from('profile_status_history').insert({
      profile_id: profileId,
      changed_by: auth.user.id,
      old_status: oldProfile,
      new_status: { account_status: 'deleted', searchable: false },
      reason: reason
    }),
    supabase.from('audit_logs').insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: 'soft_delete_profile',
      entity_type: 'profile',
      entity_id: profileId,
      new_values: { account_status: 'deleted' }
    })
  ])

  revalidatePath('/admin/members')
  revalidatePath(`/admin/members/${profileId}`)
  return { success: true }
}

export async function hardDeleteProfile(profileId: string, reason?: string) {
  const auth = await requirePermission("members.hard_delete")
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()

  // 1. Fetch profile to check details & owner_user_id
  const { data: profile, error: fetchErr } = await supabase
    .from('profiles')
    .select('id, public_id, owner_user_id')
    .eq('id', profileId)
    .single()

  if (fetchErr || !profile) {
    return { error: "Profile not found" }
  }

  // 2. Fetch associated photos and documents to clean up storage
  try {
    const { data: photos } = await supabase
      .from('profile_photos')
      .select('object_key')
      .eq('profile_id', profileId)

    const mediaBucket = process.env.MEDIA_BUCKET || 'iruvar-media'
    if (photos && photos.length > 0) {
      await Promise.allSettled(
        photos.map(p => p.object_key ? deleteFromR2(mediaBucket, p.object_key) : Promise.resolve())
      )
    }

    const { data: horoscope } = await supabase
      .from('profile_horoscope')
      .select('horoscope_object_key')
      .eq('profile_id', profileId)
      .maybeSingle()

    const secureBucket = process.env.SECURE_BUCKET || 'iruvar-secure'
    if (horoscope?.horoscope_object_key) {
      await deleteFromR2(secureBucket, horoscope.horoscope_object_key).catch(() => {})
    }
  } catch (storageErr) {
    console.error("Storage cleanup error:", storageErr)
  }

  // 3. Remove from featured profiles store
  try {
    await setProfileHomepageStatus(profileId, false)
  } catch {
    // non-fatal
  }

  // 4. Log audit log before deleting profile row
  try {
    await supabase.from('audit_logs').insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: 'hard_delete_profile',
      entity_type: 'profile',
      entity_id: profileId,
      old_values: {
        public_id: profile.public_id,
        owner_user_id: profile.owner_user_id,
        reason: reason || 'Permanently deleted by admin'
      }
    })
  } catch {
    // non-fatal
  }

  // 5. Delete profile from database (CASCADE deletes all related tables)
  const { error: deleteErr } = await supabase
    .from('profiles')
    .delete()
    .eq('id', profileId)

  if (deleteErr) {
    return { error: deleteErr.message }
  }

  // 6. Delete auth user from Supabase auth if an account was linked
  if (profile.owner_user_id) {
    try {
      await supabase.auth.admin.deleteUser(profile.owner_user_id)
    } catch (authErr) {
      console.error("Failed to delete auth user:", authErr)
    }
  }

  revalidatePath('/')
  revalidatePath('/admin/members')
  revalidatePath('/admin/suspended')
  return { success: true }
}

export async function updatePrivateContact(profileId: string, email: string, phone: string) {
  const auth = await requireAdmin()
  if (!auth) return { error: "Unauthorized" }

  const supabase = createAdminClient()
  
  const { error } = await supabase.from('profile_private').upsert({
    profile_id: profileId,
    email_address: email || null,
    phone_number: phone || null,
  }, { onConflict: 'profile_id' })

  if (error) return { error: error.message }
  
  revalidatePath(`/admin/members/${profileId}`)
  return { success: true }
}

export async function toggleHomepageFeaturedAction(profileId: string, shouldShow?: boolean) {
  const auth = await requireAdmin()
  if (!auth) return { error: "Unauthorized" }

  const currentStatus = await isProfileFeatured(profileId)
  const nextStatus = shouldShow !== undefined ? shouldShow : !currentStatus

  try {
    await setProfileHomepageStatus(profileId, nextStatus)
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not update homepage status" }
  }

  // Audit log
  try {
    const supabase = createAdminClient()
    await supabase.from('audit_logs').insert({
      actor_user_id: auth.user.id,
      actor_role: auth.role,
      action: nextStatus ? 'feature_on_homepage' : 'unfeature_from_homepage',
      entity_type: 'profile',
      entity_id: profileId,
      new_values: { show_on_homepage: nextStatus }
    })
  } catch {
    // Non-fatal
  }

  revalidatePath('/')
  revalidatePath('/admin/members')
  revalidatePath(`/admin/members/${profileId}`)
  return { success: true, isFeatured: nextStatus }
}

export async function getHomepageFeaturedIdsAction() {
  const auth = await requireAdmin()
  if (!auth) return []
  return await getFeaturedProfileIds()
}


