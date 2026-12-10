"use server"

import { uploadToR2, deleteFromR2 } from "@/lib/r2"
import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { v4 as uuidv4 } from "uuid"
import { getSiteSettings } from "@/lib/settings"
import { requirePermission } from "@/lib/permissions"

const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"]

async function canEditProfile(profileId: string, allowAdmin: boolean) {
  if (allowAdmin && await requirePermission("members.edit")) return true
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data } = await createAdminClient().from("profiles")
    .select("id").eq("id", profileId).eq("owner_user_id", user.id).maybeSingle()
  return Boolean(data)
}

export async function uploadProfilePhotoAction(profileId: string, formData: FormData) {
  if (!await canEditProfile(profileId, true)) return { error: "Forbidden" }

  const file = formData.get("file") as File
  if (!(file instanceof File)) return { error: "No file provided" }
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) return { error: "Only JPG, PNG or WEBP images are allowed" }
  if (file.size > MAX_PHOTO_BYTES) return { error: "Photo must be 5MB or smaller" }
  
  const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]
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
    
    if (error) {
      await deleteFromR2(process.env.MEDIA_BUCKET!, key)
      return { error: "Could not save the photo" }
    }
    return { success: true, key }
  } catch (e: any) {
    return { error: e.message }
  }
}

export async function uploadHoroscopeAction(profileId: string, formData: FormData) {
  if (!await canEditProfile(profileId, false)) return { error: "Forbidden" }
  const supabase = await createClient()

  const file = formData.get("file") as File
  if (!(file instanceof File)) return { error: "No file provided" }
  if (file.size > MAX_PHOTO_BYTES) return { error: "File must be 5MB or smaller" }
  
  const ext = file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '') || 'bin'
  const filename = `horoscope_${uuidv4()}.${ext}`
  const key = `profiles/${profileId}/documents/${filename}`
  
  try {
    await uploadToR2(process.env.SECURE_BUCKET!, key, file)
    
    // We update the existing record or insert if missing
    const { error } = await supabase.from("profile_horoscope").upsert({
      profile_id: profileId,
      horoscope_object_key: key
    }, { onConflict: "profile_id" })
    if (error) {
      await deleteFromR2(process.env.SECURE_BUCKET!, key)
      return { error: "Could not save the horoscope" }
    }
    
    return { success: true, key }
  } catch (e: any) {
    return { error: e.message }
  }
}

export async function deleteProfilePhotoAction(photoId: string, isAdmin = false) {
  const adminClient = createAdminClient()
  const { data: photo } = await adminClient.from("profile_photos")
    .select("profile_id, object_key").eq("id", photoId).maybeSingle()
  if (!photo || !await canEditProfile(photo.profile_id, isAdmin)) return { error: "Forbidden" }

  try {
    // Members can write their own photo rows, so only delete files in this profile's folder.
    if (photo.object_key.startsWith(`profiles/${photo.profile_id}/gallery/`)) {
      await deleteFromR2(process.env.MEDIA_BUCKET!, photo.object_key)
    }
  } catch (_) {
    // If R2 delete fails, still remove DB record
  }

  const { error } = await adminClient.from("profile_photos").delete().eq("id", photoId)
  if (error) return { error: error.message }

  return { success: true }
}

export async function togglePhotoVisibilityAction(photoId: string, hide: boolean, isAdmin = false) {
  const adminClient = createAdminClient()

  const { data: photo } = await adminClient.from("profile_photos")
    .select("profile_id").eq("id", photoId).maybeSingle()
  if (!photo || !await canEditProfile(photo.profile_id, isAdmin)) return { error: "Forbidden" }

  const { error } = await adminClient
    .from("profile_photos")
    .update({ visibility: hide ? "hidden" : "visible" })
    .eq("id", photoId)

  if (error) return { error: error.message }
  return { success: true }
}
