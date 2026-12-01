import { describe, it, expect } from 'vitest'
import { scoreCandidate, ageOn, type PartnerPreferences, type MatchCandidate } from '@/lib/matching'

const today = new Date('2026-10-16T00:00:00Z')

const noPrefs: PartnerPreferences = {
  age_min: null, age_max: null, height_min_cm: null, height_max_cm: null,
  marital_statuses: [], religion_ids: [], community_ids: [], countries: [],
  districts: [], education_levels: [], occupations: [],
}

const candidate: MatchCandidate = {
  profile_id: 'c1', public_id: 'TB000010', first_name: 'A', last_name: 'B', gender: 'Female',
  date_of_birth: '1998-03-01', height_cm: 160, marital_status: 'Never Married',
  religion_id: 'rel-hindu', community_id: 'com-1', current_country: 'Sri Lanka',
  current_district: 'Jaffna', current_city: 'Jaffna', qualification_level: 'Bachelors',
  occupation: 'Engineer', photo_object_key: null,
}

describe('ageOn', () => {
  it('counts birthdays correctly', () => {
    expect(ageOn('1998-10-16', today)).toBe(28)
    expect(ageOn('1998-10-17', today)).toBe(27)
    expect(ageOn(null, today)).toBeNull()
  })
})

describe('scoreCandidate', () => {
  it('scores 0 with no preferences and reports none set', () => {
    const s = scoreCandidate(noPrefs, candidate, today)
    expect(s).toMatchObject({ match_score: 0, hasPreferences: false, matched_criteria: [], different_criteria: [] })
  })

  it('scores only the preferences that were set', () => {
    const s = scoreCandidate({ ...noPrefs, age_min: 25, age_max: 30, countries: ['Sri Lanka'] }, candidate, today)
    expect(s.match_score).toBe(100)
    expect(s.matched_criteria).toEqual(['Age', 'Country'])
  })

  it('gives partial scores and lists what differs', () => {
    // Age (20) matches, religion (15) does not → 20/35
    const s = scoreCandidate({ ...noPrefs, age_min: 25, age_max: 30, religion_ids: ['rel-other'] }, candidate, today)
    expect(s.match_score).toBe(57)
    expect(s.different_criteria).toEqual(['Preferred Religion'])
  })

  it('treats missing candidate data as not matching', () => {
    const s = scoreCandidate({ ...noPrefs, height_min_cm: 150 }, { ...candidate, height_cm: null }, today)
    expect(s.match_score).toBe(0)
    expect(s.different_criteria).toEqual(['Preferred Height'])
  })

  it('matches text preferences case-insensitively', () => {
    const s = scoreCandidate({ ...noPrefs, occupations: ['engineer'] }, candidate, today)
    expect(s.matched_criteria).toEqual(['Occupation'])
  })
})
