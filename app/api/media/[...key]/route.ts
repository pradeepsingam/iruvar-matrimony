import { NextRequest, NextResponse } from "next/server"
import { getPresignedUrl } from "@/lib/r2"

const SIGNED_URL_TTL = 3600

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ key: string[] }> }
) {
  const params = await props.params
  const key = params.key?.join("/")

  if (!key) {
    return new NextResponse("Key not specified", { status: 400 })
  }

  // Only allow public media path (e.g. success-stories/ or profiles/gallery/)
  const isAllowedPath =
    !key.includes("..") &&
    (key.startsWith("success-stories/") ||
      key.startsWith("profiles/") ||
      key.startsWith("site/"))

  if (!isAllowedPath) {
    return new NextResponse("Access forbidden", { status: 403 })
  }

  try {
    const url = await getPresignedUrl(process.env.MEDIA_BUCKET!, key, SIGNED_URL_TTL)
    const res = NextResponse.redirect(url, 302)
    // Let browsers reuse the redirect, but expire it well before the signature does
    res.headers.set("Cache-Control", `private, max-age=${SIGNED_URL_TTL - 600}`)
    return res
  } catch (error) {
    console.error("Error signing media URL:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}
