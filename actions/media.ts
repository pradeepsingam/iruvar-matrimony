"use server"

import { uploadToR2, getPresignedUrl, deleteFromR2 } from "@/lib/r2"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { v4 as uuidv4 } from "uuid"
import { getSiteSettings } from "@/lib/settings"

const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]

export async function uploadProfilePhotoAction(profileId: string, formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const file = formData.get("file") as File
  if (!file) return { error: "No file provided" }
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) return { error: "Only JPG, PNG or WEBP images are allowed" }
  if (file.size > MAX_PHOTO_BYTES) return { error: "Photo must be 5MB or smaller" }
  
  const ext = file.name.split('.').pop()
  const filename = `${uuidv4()}.${ext}`
  const key = `profiles/${profileId}/gallery/${filename}`
  const adminClient = createAdminClient()

  const { count } = await adminClient
    .from("profile_photos")
    .select("id", { count: "exact", head: true })
    .eq("profile_id", profileId)
  const existing = count ?? 0
  const { max_photos_per_member } = await getSiteSettings()
  if (existing >= max_photos_per_member) {
    return { error: `You can upload up to ${max_photos_per_member} photos. Delete one to add another.` }
  }
  
  try {
    await uploadToR2(process.env.MEDIA_BUCKET!, key, file)

    // First photo becomes primary; later ones are appended after it
    
    const { error } = await adminClient.from("profile_photos").insert({
      profile_id: profileId,
      object_key: key,
      mime_type: file.type,
      file_size: file.size,
      position: existing + 1,
      is_primary: existing === 0
    })
    
    if (error) throw error
    return { success: true, key }
  } catch (e: any) {
    return { error: e.message }
  }
}

export async function uploadHoroscopeAction(profileId: string, formData: FormData) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: "Unauthorized" }

  const file = formData.get("file") as File
  if (!file) return { error: "No file provided" }
  
  const ext = file.name.split('.').pop()
  const filename = `horoscope_${uuidv4()}.${ext}`
  const key = `profiles/${profileId}/documents/${filename}`
  
  try {
    await uploadToR2(process.env.SECURE_BUCKET!, key, file)
    
    // We update the existing record or insert if missing
    await supabase.from("profile_horoscope").upsert({
      profile_id: profileId,
      horoscope_object_key: key
    }, { onConflict: "profile_id" })
    
    return { success: true, key }
  } catch (e: any) {
    return { error: e.message }
  }
}

export async function getSignedPhotoUrl(key: string) {
  try {
    const url = await getPresignedUrl(process.env.MEDIA_BUCKET!, key)
    return { url }
  } catch (e: any) {
    return { error: e.message }
  }
}

export async function deleteProfilePhotoAction(photoId: string, objectKey: string, isAdmin = false) {
  const adminClient = createAdminClient()

  if (isAdmin) {
    // Admin path: require admin session (checked server-side via requireAdmin in the calling page)
    // Just proceed with admin client
  } else {
    // Member path: verify ownership
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    const { data: photo } = await adminClient
      .from("profile_photos")
      .select("profile_id, profiles!inner(owner_user_id)")
      .eq("id", photoId)
      .single()

    if (!photo) return { error: "Photo not found" }
    const ownerUserId = (photo as any).profiles?.owner_user_id
    if (ownerUserId !== user.id) return { error: "Forbidden" }
  }

  try {
    await deleteFromR2(process.env.MEDIA_BUCKET!, objectKey)
  } catch (_) {
    // If R2 delete fails, still remove DB record
  }

  const { error } = await adminClient.from("profile_photos").delete().eq("id", photoId)
  if (error) return { error: error.message }

  return { success: true }
}

export async function togglePhotoVisibilityAction(photoId: string, hide: boolean, isAdmin = false) {
  const adminClient = createAdminClient()

  if (!isAdmin) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: "Unauthorized" }

    const { data: photo } = await adminClient
      .from("profile_photos")
      .select("profile_id, profiles!inner(owner_user_id)")
      .eq("id", photoId)
      .single()

    if (!photo) return { error: "Photo not found" }
    const ownerUserId = (photo as any).profiles?.owner_user_id
    if (ownerUserId !== user.id) return { error: "Forbidden" }
  }

  const { error } = await adminClient
    .from("profile_photos")
    .update({ visibility: hide ? "hidden" : "visible" })
    .eq("id", photoId)

  if (error) return { error: error.message }
  return { success: true }
}
