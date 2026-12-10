import { AwsClient } from "aws4fetch"
import { getBucket } from "@/lib/r2/runtime"

// aws4fetch signs requests with fetch + WebCrypto, so it runs on Cloudflare Workers
// (the AWS SDK's Node runtime reads ~/.aws via fs, which Workers don't support).
let client: AwsClient | null = null

function r2() {
  client ??= new AwsClient({
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    service: "s3",
    region: "auto",
  })
  return client
}

function objectUrl(bucket: string, key: string) {
  const path = key.split("/").map(encodeURIComponent).join("/")
  return new URL(`https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${bucket}/${path}`)
}

async function assertOk(res: Response, action: string) {
  if (!res.ok) {
    const body = await res.text().catch(() => "")
    throw new Error(`R2 ${action} failed (${res.status}): ${body.slice(0, 200)}`)
  }
  return res
}

export async function uploadToR2(bucket: string, key: string, file: File | Blob) {
  const bound = getBucket(bucket)
  if (bound) {
    await bound.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || "application/octet-stream" },
    })
    return key
  }
  const res = await r2().fetch(objectUrl(bucket, key), {
    method: "PUT",
    body: await file.arrayBuffer(),
    headers: { "Content-Type": file.type || "application/octet-stream" },
  })
  await assertOk(res, "upload")
  return key
}

export async function deleteFromR2(bucket: string, key: string) {
  const bound = getBucket(bucket)
  if (bound) return bound.delete(key)
  const res = await r2().fetch(objectUrl(bucket, key), { method: "DELETE" })
  // S3 returns 204 for deletes, including keys that don't exist
  await assertOk(res, "delete")
}

export async function getObjectFromR2(bucket: string, key: string) {
  const bound = getBucket(bucket)
  if (bound) {
    const object = await bound.get(key)
    if (!object) return null
    const headers = new Headers()
    object.writeHttpMetadata(headers)
    headers.set("ETag", object.httpEtag)
    return new Response(object.body, { headers })
  }
  const res = await r2().fetch(objectUrl(bucket, key))
  if (res.status === 404) return null
  return assertOk(res, "get")
}
