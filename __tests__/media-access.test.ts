import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({
  user: null as { id: string } | null,
  admin: false,
  photo: null as Record<string, unknown> | null,
  profile: null as Record<string, unknown> | null,
  changes: [] as string[],
}))
const storage = vi.hoisted(() => ({
  deleteFromR2: vi.fn(), uploadToR2: vi.fn(),
  getObjectFromR2: vi.fn(async () => new Response("image")),
}))

vi.mock("@/lib/r2", () => storage)
vi.mock("@/lib/permissions", () => ({ requirePermission: async () => state.admin ? { role: "staff" } : null }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ auth: { getUser: async () => ({ data: { user: state.user } }) } }),
}))
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(table: string) {
      const filters: Record<string, unknown> = {}
      const query = {
        select: () => query,
        eq: (column: string, value: unknown) => { filters[column] = value; return query },
        delete: () => { state.changes.push("delete"); return query },
        update: () => { state.changes.push("update"); return query },
        maybeSingle: async () => {
          const row = table === "profile_photos" ? state.photo : state.profile
          const match = row && Object.entries(filters).every(([key, value]) => !(key in row) || row[key] === value)
          return { data: match ? row : null }
        },
        then: (done: (result: { error: null }) => unknown) => done({ error: null }),
      }
      return query
    },
  }),
}))

import { deleteProfilePhotoAction, togglePhotoVisibilityAction, uploadProfilePhotoAction } from "@/actions/media"
import { GET } from "@/app/api/media/[...key]/route"

const key = "profiles/p1/gallery/a.jpg"
const read = (path = key) => GET(new Request("http://localhost"), { params: Promise.resolve({ key: path.split("/") }) })

beforeEach(() => {
  vi.clearAllMocks()
  Object.assign(state, {
    user: null, admin: false, changes: [],
    photo: {
      id: "photo1", profile_id: "p1", object_key: key, visibility: null,
      profile: { owner_user_id: "owner", account_status: "active", verification_status: "verified", show_on_homepage: false },
    },
    profile: { id: "p1", owner_user_id: "owner", account_status: "active", registration_status: "completed", verification_status: "verified" },
  })
})

describe("photo actions", () => {
  it.each([null, { id: "stranger" }])("ignores a claimed admin flag from %o", async user => {
    state.user = user
    expect(await deleteProfilePhotoAction("photo1", true)).toEqual({ error: "Forbidden" })
    expect(await togglePhotoVisibilityAction("photo1", true, true)).toEqual({ error: "Forbidden" })
    expect(await uploadProfilePhotoAction("p1", new FormData())).toEqual({ error: "Forbidden" })
    expect(storage.deleteFromR2).not.toHaveBeenCalled()
    expect(state.changes).toEqual([])
  })

  it("lets the owner delete their photo", async () => {
    state.user = { id: "owner" }
    expect(await deleteProfilePhotoAction("photo1")).toEqual({ success: true })
    expect(storage.deleteFromR2).toHaveBeenCalledWith(process.env.MEDIA_BUCKET, key)
  })

  it("lets a real admin hide a photo", async () => {
    state.admin = true
    expect(await togglePhotoVisibilityAction("photo1", true, true)).toEqual({ success: true })
  })

  it("never deletes a file outside the profile's folder", async () => {
    state.user = { id: "owner" }
    state.photo!.object_key = "profiles/p2/gallery/b.jpg"
    await deleteProfilePhotoAction("photo1")
    expect(storage.deleteFromR2).not.toHaveBeenCalled()
  })
})

describe("photo access", () => {
  const profile = () => state.photo!.profile as Record<string, unknown>

  it("shows homepage photos to visitors", async () => {
    profile().show_on_homepage = true
    expect((await read()).status).toBe(200)
  })

  it("keeps hidden and suspended homepage photos from visitors", async () => {
    profile().show_on_homepage = true
    state.photo!.visibility = "hidden"
    expect((await read()).status).toBe(404)
    Object.assign(state.photo!, { visibility: "visible" })
    profile().account_status = "suspended"
    expect((await read()).status).toBe(404)
  })

  it("keeps other member photos from visitors", async () => {
    expect((await read()).status).toBe(404)
  })

  it("shows member photos to verified members without caching them", async () => {
    state.user = { id: "owner" }
    const response = await read()
    expect(response.status).toBe(200)
    expect(response.headers.get("Cache-Control")).toBe("private, no-store")
  })

  it("refuses documents and photos registered to another profile", async () => {
    state.user = { id: "owner" }
    expect((await read("profiles/p1/documents/horoscope.pdf")).status).toBe(403)
    state.photo!.object_key = "profiles/p2/gallery/a.jpg"
    expect((await read("profiles/p2/gallery/a.jpg")).status).toBe(404)
  })
})
