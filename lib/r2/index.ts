import { AwsClient } from "aws4fetch"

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
  const res = await r2().fetch(objectUrl(bucket, key), {
    method: "PUT",
    body: await file.arrayBuffer(),
    headers: { "Content-Type": file.type || "application/octet-stream" },
  })
  await assertOk(res, "upload")
  return key
}

export async function getPresignedUrl(bucket: string, key: string, expiresIn = 3600) {
  const url = objectUrl(bucket, key)
  url.searchParams.set("X-Amz-Expires", String(expiresIn))
  const signed = await r2().sign(new Request(url, { method: "GET" }), { aws: { signQuery: true } })
  return signed.url
}

export async function deleteFromR2(bucket: string, key: string) {
  const res = await r2().fetch(objectUrl(bucket, key), { method: "DELETE" })
  // S3 returns 204 for deletes, including keys that don't exist
  await assertOk(res, "delete")
}

export async function getObjectFromR2(bucket: string, key: string) {
  const res = await r2().fetch(objectUrl(bucket, key))
  return assertOk(res, "get")
}
