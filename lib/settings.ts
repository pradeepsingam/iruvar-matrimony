import { cache } from "react"
import { z } from "zod"
import { createAdminClient } from "@/lib/supabase/admin"

export const siteSettingsSchema = z.object({
  support_email: z.string().trim().email("Enter a valid support email"),
  support_phone: z.string().trim().max(40),
  whatsapp_number: z.string().trim().max(40),
  office_hours: z.string().trim().max(120),
  office_address: z.string().trim().max(300),

  registrations_open: z.boolean(),
  registrations_closed_message: z.string().trim().max(300),

  max_photos_per_member: z.coerce.number().int().min(1, "At least 1 photo").max(20, "At most 20 photos"),

  announcement_enabled: z.boolean(),
  announcement_text: z.string().trim().max(200),
})

export type SiteSettings = z.infer<typeof siteSettingsSchema>

// Matches what the site showed before settings were editable
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  support_email: "support@iruvar.example",
  support_phone: "",
  whatsapp_number: "",
  office_hours: "Monday - Friday, 9:00 AM - 5:00 PM (IST)",
  office_address: "",

  registrations_open: true,
  registrations_closed_message: "New registrations are temporarily paused. Please check back soon.",

  max_photos_per_member: 6,

  announcement_enabled: false,
  announcement_text: "",
}

/**
 * Current site settings, falling back to defaults for anything unset
 * (or everything, if the site_settings table hasn't been migrated yet).
 * Cached per request.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const { data, error } = await createAdminClient().from("site_settings").select("key, value")
    if (error || !data) return DEFAULT_SITE_SETTINGS

    const stored = Object.fromEntries(data.map((row) => [row.key, row.value]))
    const merged = { ...DEFAULT_SITE_SETTINGS, ...stored }
    const parsed = siteSettingsSchema.safeParse(merged)
    return parsed.success ? parsed.data : DEFAULT_SITE_SETTINGS
  } catch {
    return DEFAULT_SITE_SETTINGS
  }
})
