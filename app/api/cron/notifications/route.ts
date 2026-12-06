import { timingSafeEqual } from "node:crypto"
import { getEnv } from "@/lib/env"
import { processEmailQueue } from "@/lib/email-queue"

export const runtime = "nodejs"
export const maxDuration = 60

export async function POST(request: Request) {
  const secret = getEnv("CRON_SECRET")
  const received = request.headers.get("authorization") ?? ""
  const expected = `Bearer ${secret}`
  if (!secret || Buffer.byteLength(received) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(received), Buffer.from(expected))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }
  try {
    return Response.json(await processEmailQueue(), { headers: { "Cache-Control": "no-store" } })
  } catch {
    return Response.json({ error: "Notification processing is unavailable" }, { status: 503 })
  }
}
