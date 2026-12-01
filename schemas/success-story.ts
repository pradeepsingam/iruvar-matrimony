import { z } from "zod"

export const MAX_STORY_IMAGES = 3
export const MAX_STORY_IMAGE_SIZE_BYTES = 2 * 1024 * 1024 // 2MB
export const ALLOWED_STORY_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp"
]
export const ALLOWED_STORY_IMAGE_EXTS = [".jpg", ".jpeg", ".png", ".webp"]

export const successStoryPhotoSchema = z.object({
  id: z.string().optional(),
  key: z.string(),
  url: z.string(),
  name: z.string().optional(),
  size: z.number().optional(),
  type: z.string().optional(),
})

export const successStoryFormSchema = z.object({
  id: z.string().optional(),
  heading: z
    .string()
    .trim()
    .min(3, "Heading must be at least 3 characters")
    .max(255, "Heading cannot exceed 255 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description cannot exceed 1000 characters"),
  contents: z
    .string()
    .trim()
    .min(20, "Contents must be at least 20 characters"),
  published_date: z
    .string()
    .min(1, "Published date is required")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Published date must be in YYYY-MM-DD format"),
  is_hidden: z.boolean().default(false),
  photos: z
    .array(successStoryPhotoSchema)
    .max(MAX_STORY_IMAGES, `Maximum of ${MAX_STORY_IMAGES} photos allowed`)
    .default([]),
})

export type SuccessStoryPhoto = z.infer<typeof successStoryPhotoSchema>
export type SuccessStoryFormData = z.infer<typeof successStoryFormSchema>

export interface SuccessStory {
  id: string
  heading: string
  description: string
  contents: string
  photos: SuccessStoryPhoto[]
  published_date: string
  is_hidden: boolean
  created_by?: string | null
  created_at?: string
  updated_at?: string
}
