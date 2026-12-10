// AI-generated demo portraits are shown blurred (see globals.css).
const demoPortraits = new Set([
  "profiles/0d452588-d54a-4c52-9dbc-16861ac82e1a/gallery/demo.webp",
  "profiles/12bb6b1a-376d-4e9a-aa9d-a392e867c24e/gallery/demo.webp",
  "profiles/33f57e51-f7df-4aa1-b014-f25ed5d34054/gallery/demo.webp",
  "profiles/42cbd625-b817-4f2b-98bd-c9e2d24742b9/gallery/demo.webp",
  "profiles/688cf67b-158f-4eff-8051-dc809a7db81e/gallery/demo.webp",
  "profiles/8286c629-e529-4af1-8d0f-7e0c2d98b846/gallery/demo.webp",
  "profiles/aab02b73-6e5e-480e-af0e-7923a415794e/gallery/demo.webp",
  "profiles/c5254d98-dd0e-4195-92b7-1632fb08efe8/gallery/demo.webp",
  "profiles/e1a254cf-1ab9-42b5-8308-16c552c1da8c/gallery/demo.webp",
  "profiles/ef1767ac-8cde-42a3-b362-d04118372d46/gallery/demo.webp",
])

// Media is served through /api/media, which checks access before reading R2.
export function mediaUrl(objectKey: string) {
  const path = `/api/media/${objectKey}`
  return demoPortraits.has(objectKey) ? `${path}?demo-portrait=1` : path
}
