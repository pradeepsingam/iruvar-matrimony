import { NextResponse } from "next/server"
import { getObjectFromR2 } from "@/lib/r2"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { requirePermission } from "@/lib/permissions"

type PhotoAccess = "public" | "private" | null

async function profilePhotoAccess(key: string): Promise<PhotoAccess> {
  const db = createAdminClient()
  const { data: photo } = await db.from("profile_photos")
    .select("visibility, profile:profiles!inner(owner_user_id, account_status, verification_status, show_on_homepage)")
    .eq("object_key", key).eq("profile_id", key.split("/")[1]).maybeSingle()
  if (!photo?.profile) return null
  const profile = Array.isArray(photo.profile) ? photo.profile[0] : photo.profile
  if (!profile) return null
  // A photo with no visibility set is visible everywhere else in the app.
  const visible = photo.visibility !== "hidden" && profile.account_status === "active"
  if (visible && profile.show_on_homepage) return "public"

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  if (user.id === profile.owner_user_id || await requirePermission("members.view")) return "private"
  if (!visible || profile.verification_status !== "verified") return null
  const { data: member } = await db.from("profiles").select("id")
    .eq("owner_user_id", user.id).eq("account_status", "active")
    .eq("registration_status", "completed").eq("verification_status", "verified").maybeSingle()
  return member ? "private" : null
}

async function canReadStoryPhoto(key: string) {
  const { data } = await createAdminClient().from("success_stories")
    .select("id").eq("is_hidden", false).contains("photos", [{ key }]).limit(1)
  return Boolean(data?.length || await requirePermission("content.manage"))
}

export async function GET(
  _req: Request,
  props: { params: Promise<{ key: string[] }> }
) {
  const params = await props.params
  const key = params.key?.join("/")

  if (!key) {
    return new NextResponse("Key not specified", { status: 400 })
  }

  const isProfilePhoto = /^profiles\/[^/]+\/gallery\/[^/]+$/.test(key)
  const isStoryPhoto = key.startsWith("success-stories/")
  const isAllowedPath =
    !key.includes("..") &&
    (isStoryPhoto ||
      isProfilePhoto ||
      key.startsWith("site/"))

  if (!isAllowedPath) {
    return new NextResponse("Access forbidden", { status: 403 })
  }

  try {
    const access = isProfilePhoto ? await profilePhotoAccess(key) : "public"
    if (!access) {
      return new NextResponse("Not found", { status: 404 })
    }
    if (isStoryPhoto && !await canReadStoryPhoto(key)) {
      return new NextResponse("Not found", { status: 404 })
    }
    const res = await getObjectFromR2(process.env.MEDIA_BUCKET!, key)
    if (!res) return new NextResponse("Not found", { status: 404 })
    res.headers.set("Cache-Control", access === "private" ? "private, no-store" : "private, max-age=300")
    res.headers.set("X-Content-Type-Options", "nosniff")
    return res
  } catch (error) {
    console.error("Error reading media:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}
