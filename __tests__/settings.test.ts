import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockSelect = vi.fn()
vi.mock('@/lib/supabase/admin', () => ({
  createAdminClient: () => ({ from: () => ({ select: mockSelect }) }),
}))

// react.cache memoises across calls; make it a pass-through for tests
vi.mock('react', async (orig) => ({ ...(await orig<typeof import('react')>()), cache: (fn: unknown) => fn }))

import { getSiteSettings, DEFAULT_SITE_SETTINGS, siteSettingsSchema } from '@/lib/settings'

describe('site settings', () => {
  beforeEach(() => vi.clearAllMocks())

  it('falls back to defaults when the table is missing', async () => {
    mockSelect.mockResolvedValueOnce({ data: null, error: { code: 'PGRST205', message: 'Could not find the table' } })
    expect(await getSiteSettings()).toEqual(DEFAULT_SITE_SETTINGS)
  })

  it('merges stored values over defaults', async () => {
    mockSelect.mockResolvedValueOnce({
      data: [
        { key: 'registrations_open', value: false },
        { key: 'max_photos_per_member', value: 3 },
      ],
      error: null,
    })
    const s = await getSiteSettings()
    expect(s.registrations_open).toBe(false)
    expect(s.max_photos_per_member).toBe(3)
    expect(s.support_email).toBe(DEFAULT_SITE_SETTINGS.support_email)
  })

  it('rejects invalid values', () => {
    expect(siteSettingsSchema.safeParse({ ...DEFAULT_SITE_SETTINGS, max_photos_per_member: 0 }).success).toBe(false)
    expect(siteSettingsSchema.safeParse({ ...DEFAULT_SITE_SETTINGS, support_email: 'nope' }).success).toBe(false)
  })
})
