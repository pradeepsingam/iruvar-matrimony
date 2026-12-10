import { env } from "cloudflare:workers"
import type { StorageBucket } from "./runtime"

export function getBucket(name: string): StorageBucket | undefined {
  const bindings = env as {
    MEDIA_BUCKET?: string
    SECURE_BUCKET?: string
    IRUVAR_MEDIA?: StorageBucket
    IRUVAR_SECURE?: StorageBucket
  }
  if (name === bindings.MEDIA_BUCKET) return bindings.IRUVAR_MEDIA
  if (name === bindings.SECURE_BUCKET) return bindings.IRUVAR_SECURE
}
