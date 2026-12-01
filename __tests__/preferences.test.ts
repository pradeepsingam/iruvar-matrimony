import { describe, it, expect } from 'vitest'
import { cleanPreferences } from '@/lib/preferences'

describe('cleanPreferences', () => {
  it('keeps valid values and drops invalid ones', () => {
    const row = cleanPreferences('p1', {
      age_min: '25', age_max: 0, height_min_cm: 'abc',
      religion_ids: ['1dedd02c-e298-4156-a7c1-018f48d18197', 'not-a-uuid'],
      countries: ['Sri Lanka', '  ', 5],
    })
    expect(row).toMatchObject({
      profile_id: 'p1', age_min: 25, age_max: null, height_min_cm: null,
      religion_ids: ['1dedd02c-e298-4156-a7c1-018f48d18197'], countries: ['Sri Lanka'],
    })
    expect(row).not.toHaveProperty('community_ids')
  })
})
