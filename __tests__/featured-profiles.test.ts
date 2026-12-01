import { describe, it, expect, vi, beforeEach } from 'vitest'

const calls: { method: string; args: unknown[] }[] = []
let result: { data: unknown; error: unknown } = { data: [], error: null }

const builder: Record<string, unknown> = {}
for (const m of ['select', 'update', 'eq']) {
  builder[m] = (...args: unknown[]) => { calls.push({ method: m, args }); return builder }
}
builder.maybeSingle = () => Promise.resolve(result)
builder.then = (resolve: (v: unknown) => unknown) => Promise.resolve(result).then(resolve)

vi.mock('@/lib/supabase/admin', () => ({ createAdminClient: () => ({ from: () => builder }) }))

import { getFeaturedProfileIds, setProfileHomepageStatus, isProfileFeatured } from '@/lib/featured-profiles'

describe('featured profiles (database only)', () => {
  beforeEach(() => { calls.length = 0; result = { data: [], error: null } })

  it('lists profiles with show_on_homepage = true', async () => {
    result = { data: [{ id: 'a' }, { id: 'b' }], error: null }
    expect(await getFeaturedProfileIds()).toEqual(['a', 'b'])
    expect(calls).toContainEqual({ method: 'eq', args: ['show_on_homepage', true] })
  })

  it('returns no IDs when the query fails', async () => {
    result = { data: null, error: { message: 'boom' } }
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(await getFeaturedProfileIds()).toEqual([])
  })

  it('updates the column and surfaces errors', async () => {
    await setProfileHomepageStatus('p1', false)
    expect(calls).toContainEqual({ method: 'update', args: [{ show_on_homepage: false }] })
    result = { data: null, error: { message: 'denied' } }
    await expect(setProfileHomepageStatus('p1', true)).rejects.toThrow(/denied/)
  })

  it('reads a single profile flag', async () => {
    result = { data: { show_on_homepage: true }, error: null }
    expect(await isProfileFeatured('p1')).toBe(true)
  })
})
