// Public media is served via /api/media, which redirects to a short-lived signed R2 URL.
export function mediaUrl(objectKey: string) {
  return `/api/media/${objectKey}`
}
