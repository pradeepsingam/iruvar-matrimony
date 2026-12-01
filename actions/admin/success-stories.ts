"use server"

import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/permissions"
import { uploadToR2, deleteFromR2 } from "@/lib/r2"
import { 
  successStoryFormSchema, 
  SuccessStoryFormData, 
  SuccessStory, 
  SuccessStoryPhoto,
  MAX_STORY_IMAGES,
  MAX_STORY_IMAGE_SIZE_BYTES,
  ALLOWED_STORY_IMAGE_TYPES,
  ALLOWED_STORY_IMAGE_EXTS
} from "@/schemas/success-story"
import { revalidatePath } from "next/cache"
import { v4 as uuidv4 } from "uuid"
import fs from "fs/promises"
import path from "path"

const FALLBACK_FILE_PATH = path.join(process.cwd(), "data", "success-stories.json")

// Helper to check if a Supabase error is table not found (code PGRST205)
function isTableMissingError(error: any): boolean {
  if (!error) return false
  return (
    error.code === "PGRST205" ||
    (typeof error.message === "string" && error.message.includes("Could not find the table"))
  )
}

// Fallback file helpers
async function readFallbackStories(): Promise<SuccessStory[]> {
  try {
    const content = await fs.readFile(FALLBACK_FILE_PATH, "utf-8")
    return JSON.parse(content) as SuccessStory[]
  } catch {
    return []
  }
}

async function writeFallbackStories(stories: SuccessStory[]): Promise<void> {
  try {
    await fs.mkdir(path.dirname(FALLBACK_FILE_PATH), { recursive: true })
    await fs.writeFile(FALLBACK_FILE_PATH, JSON.stringify(stories, null, 2), "utf-8")
  } catch (err) {
    console.error("Failed to write fallback stories file:", err)
  }
}

// 1. Get all success stories (for Admin Panel)
export async function getSuccessStoriesAction(): Promise<{
  success: boolean
  data: SuccessStory[]
  isDbTableReady: boolean
  error?: string
}> {
  const auth = await requireAdmin()
  if (!auth) {
    return { success: false, data: [], isDbTableReady: false, error: "Unauthorized" }
  }

  const supabase = createAdminClient()

  try {
    const { data, error } = await supabase
      .from("success_stories")
      .select("*")
      .order("published_date", { ascending: false })

    if (error) {
      if (isTableMissingError(error)) {
        // Table doesn't exist in Supabase yet; use fallback file
        const fallbackData = await readFallbackStories()
        fallbackData.sort((a, b) => new Date(b.published_date).getTime() - new Date(a.published_date).getTime())
        return { success: true, data: fallbackData, isDbTableReady: false }
      }
      return { success: false, data: [], isDbTableReady: false, error: error.message }
    }

    return { success: true, data: data as SuccessStory[], isDbTableReady: true }
  } catch (err: any) {
    const fallbackData = await readFallbackStories()
    return { success: true, data: fallbackData, isDbTableReady: false }
  }
}

// 2. Get published success stories (for Public View)
export async function getPublishedSuccessStoriesAction(): Promise<{
  success: boolean
  data: SuccessStory[]
  error?: string
}> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { success: true, data: [] }
  }
  const supabase = createAdminClient()

  try {
    const { data, error } = await supabase
      .from("success_stories")
      .select("*")
      .eq("is_hidden", false)
      .order("published_date", { ascending: false })

    if (error) {
      if (isTableMissingError(error)) {
        const fallbackData = await readFallbackStories()
        const active = fallbackData.filter((s) => !s.is_hidden)
        active.sort((a, b) => new Date(b.published_date).getTime() - new Date(a.published_date).getTime())
        return { success: true, data: active }
      }
      return { success: false, data: [], error: error.message }
    }

    return { success: true, data: data as SuccessStory[] }
  } catch {
    const fallbackData = await readFallbackStories()
    const active = fallbackData.filter((s) => !s.is_hidden)
    return { success: true, data: active }
  }
}

// 3. Upload a single photo for a success story
export async function uploadStoryPhotoAction(formData: FormData): Promise<{
  success: boolean
  photo?: SuccessStoryPhoto
  error?: string
}> {
  const auth = await requireAdmin()
  if (!auth) {
    return { success: false, error: "Unauthorized" }
  }

  const file = formData.get("file") as File | null
  if (!file) {
    return { success: false, error: "No image file provided" }
  }

  // Validate MIME type
  if (!ALLOWED_STORY_IMAGE_TYPES.includes(file.type)) {
    return {
      success: false,
      error: `Invalid file format (${file.type || "unknown"}). Only JPG, PNG, and WEBP formats are accepted.`,
    }
  }

  // Validate File Extension
  const ext = ("." + (file.name.split(".").pop() || "")).toLowerCase()
  if (!ALLOWED_STORY_IMAGE_EXTS.includes(ext)) {
    return {
      success: false,
      error: `Invalid file extension (${ext}). Only .jpg, .jpeg, .png, and .webp are accepted.`,
    }
  }

  // Validate File Size (max 2MB)
  if (file.size > MAX_STORY_IMAGE_SIZE_BYTES) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2)
    return {
      success: false,
      error: `Image size (${sizeInMB} MB) exceeds the maximum limit of 2MB.`,
    }
  }

  try {
    const photoId = uuidv4()
    const filename = `${photoId}${ext}`
    const key = `success-stories/${filename}`

    await uploadToR2(process.env.MEDIA_BUCKET!, key, file)

    const photo: SuccessStoryPhoto = {
      id: photoId,
      key,
      url: `/api/media/${key}`,
      name: file.name,
      size: file.size,
      type: file.type,
    }

    return { success: true, photo }
  } catch (err: any) {
    console.error("R2 story image upload error:", err)
    return { success: false, error: err.message || "Failed to upload image" }
  }
}

// 4. Create Success Story
export async function createSuccessStoryAction(
  data: SuccessStoryFormData
): Promise<{
  success: boolean
  story?: SuccessStory
  error?: string
}> {
  const auth = await requireAdmin()
  if (!auth) {
    return { success: false, error: "Unauthorized" }
  }

  const parsed = successStoryFormSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid input data" }
  }

  if (parsed.data.photos.length > MAX_STORY_IMAGES) {
    return { success: false, error: `Maximum of ${MAX_STORY_IMAGES} photos allowed per story` }
  }

  const supabase = createAdminClient()
  const storyId = uuidv4()
  const now = new Date().toISOString()

  const newStory: SuccessStory = {
    id: storyId,
    heading: parsed.data.heading,
    description: parsed.data.description,
    contents: parsed.data.contents,
    photos: parsed.data.photos,
    published_date: parsed.data.published_date,
    is_hidden: parsed.data.is_hidden,
    created_by: auth.user.id,
    created_at: now,
    updated_at: now,
  }

  try {
    const { error } = await supabase.from("success_stories").insert(newStory)

    if (error) {
      if (isTableMissingError(error)) {
        // Fallback file save
        const stories = await readFallbackStories()
        stories.unshift(newStory)
        await writeFallbackStories(stories)
      } else {
        return { success: false, error: error.message }
      }
    }

    // Try audit log
    try {
      await supabase.from("audit_logs").insert({
        actor_user_id: auth.user.id,
        actor_role: auth.role,
        action: "create_success_story",
        entity_type: "success_stories",
        entity_id: storyId,
        new_values: { heading: newStory.heading, is_hidden: newStory.is_hidden },
      })
    } catch {}

    revalidatePath("/admin/success")
    revalidatePath("/success-stories")
    revalidatePath("/")

    return { success: true, story: newStory }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// 5. Update Success Story
export async function updateSuccessStoryAction(
  id: string,
  data: SuccessStoryFormData
): Promise<{
  success: boolean
  story?: SuccessStory
  error?: string
}> {
  const auth = await requireAdmin()
  if (!auth) {
    return { success: false, error: "Unauthorized" }
  }

  const parsed = successStoryFormSchema.safeParse(data)
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid input data" }
  }

  if (parsed.data.photos.length > MAX_STORY_IMAGES) {
    return { success: false, error: `Maximum of ${MAX_STORY_IMAGES} photos allowed per story` }
  }

  const supabase = createAdminClient()
  const updatePayload = {
    heading: parsed.data.heading,
    description: parsed.data.description,
    contents: parsed.data.contents,
    photos: parsed.data.photos,
    published_date: parsed.data.published_date,
    is_hidden: parsed.data.is_hidden,
    updated_at: new Date().toISOString(),
  }

  try {
    const { error } = await supabase
      .from("success_stories")
      .update(updatePayload)
      .eq("id", id)

    if (error) {
      if (isTableMissingError(error)) {
        const stories = await readFallbackStories()
        const index = stories.findIndex((s) => s.id === id)
        if (index !== -1) {
          stories[index] = { ...stories[index], ...updatePayload }
          await writeFallbackStories(stories)
        } else {
          return { success: false, error: "Story not found" }
        }
      } else {
        return { success: false, error: error.message }
      }
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_user_id: auth.user.id,
        actor_role: auth.role,
        action: "update_success_story",
        entity_type: "success_stories",
        entity_id: id,
        new_values: updatePayload,
      })
    } catch {}

    revalidatePath("/admin/success")
    revalidatePath("/success-stories")
    revalidatePath("/")

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// 6. Delete Success Story
export async function deleteSuccessStoryAction(id: string): Promise<{
  success: boolean
  error?: string
}> {
  const auth = await requireAdmin()
  if (!auth) {
    return { success: false, error: "Unauthorized" }
  }

  const supabase = createAdminClient()

  try {
    // Attempt to retrieve existing story to remove photos from R2
    let photosToDelete: SuccessStoryPhoto[] = []
    const { data: existing } = await supabase.from("success_stories").select("photos").eq("id", id).single()
    if (existing?.photos && Array.isArray(existing.photos)) {
      photosToDelete = existing.photos
    } else {
      const fallbackStories = await readFallbackStories()
      const found = fallbackStories.find((s) => s.id === id)
      if (found?.photos) photosToDelete = found.photos
    }

    // Best-effort delete photos from R2
    for (const photo of photosToDelete) {
      if (photo.key && photo.key.startsWith("success-stories/")) {
        try {
          await deleteFromR2(process.env.MEDIA_BUCKET!, photo.key)
        } catch (e) {
          console.warn("Failed to delete story image from R2:", photo.key, e)
        }
      }
    }

    const { error } = await supabase.from("success_stories").delete().eq("id", id)

    if (error) {
      if (isTableMissingError(error)) {
        const stories = await readFallbackStories()
        const filtered = stories.filter((s) => s.id !== id)
        await writeFallbackStories(filtered)
      } else {
        return { success: false, error: error.message }
      }
    } else {
      // Also sync fallback if present
      const stories = await readFallbackStories()
      const filtered = stories.filter((s) => s.id !== id)
      await writeFallbackStories(filtered)
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_user_id: auth.user.id,
        actor_role: auth.role,
        action: "delete_success_story",
        entity_type: "success_stories",
        entity_id: id,
      })
    } catch {}

    revalidatePath("/admin/success")
    revalidatePath("/success-stories")
    revalidatePath("/")

    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

// 7. Toggle Hide/Publish Story
export async function toggleStoryVisibilityAction(
  id: string,
  is_hidden: boolean
): Promise<{
  success: boolean
  is_hidden?: boolean
  error?: string
}> {
  const auth = await requireAdmin()
  if (!auth) {
    return { success: false, error: "Unauthorized" }
  }

  const supabase = createAdminClient()
  const payload = {
    is_hidden,
    updated_at: new Date().toISOString(),
  }

  try {
    const { error } = await supabase.from("success_stories").update(payload).eq("id", id)

    if (error) {
      if (isTableMissingError(error)) {
        const stories = await readFallbackStories()
        const index = stories.findIndex((s) => s.id === id)
        if (index !== -1) {
          stories[index].is_hidden = is_hidden
          stories[index].updated_at = payload.updated_at
          await writeFallbackStories(stories)
        } else {
          return { success: false, error: "Story not found" }
        }
      } else {
        return { success: false, error: error.message }
      }
    }

    try {
      await supabase.from("audit_logs").insert({
        actor_user_id: auth.user.id,
        actor_role: auth.role,
        action: is_hidden ? "hide_success_story" : "publish_success_story",
        entity_type: "success_stories",
        entity_id: id,
        new_values: { is_hidden },
      })
    } catch {}

    revalidatePath("/admin/success")
    revalidatePath("/success-stories")
    revalidatePath("/")

    return { success: true, is_hidden }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}
