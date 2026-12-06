import { createAdminClient } from "@/lib/supabase/admin"

// Server-side matching engine. Replaces the get_profile_matches SQL function,
// which was never applied to the database (and read occupation from the wrong table).

export interface PartnerPreferences {
  age_min: number | null
  age_max: number | null
  height_min_cm: number | null
  height_max_cm: number | null
  marital_statuses: string[] | null
  religion_ids: string[] | null
  community_ids: string[] | null
  countries: string[] | null
  districts: string[] | null
  education_levels: string[] | null
  occupations: string[] | null
}

export interface MatchCandidate {
  profile_id: string
  public_id: string
  first_name: string | null
  last_name: string | null
  gender: string | null
  date_of_birth: string | null
  height_cm: number | null
  marital_status: string | null
  religion_id: string | null
  community_id: string | null
  current_country: string | null
  current_district: string | null
  current_city: string | null
  qualification_level: string | null
  occupation: string | null
  photo_object_key: string | null
}

export interface ProfileMatch extends MatchCandidate {
  match_score: number
  matched_criteria: string[]
  different_criteria: string[]
}

interface Criterion {
  label: string
  weight: number
  /** null when the member hasn't set this preference */
  matches: (p: PartnerPreferences, c: MatchCandidate, age: number | null) => boolean | null
}

const has = (list: string[] | null | undefined) => Array.isArray(list) && list.length > 0
const inList = (list: string[] | null, value: string | null) =>
  !has(list) ? null : value != null && list!.some((v) => v.toLowerCase() === value.toLowerCase())

const inRange = (min: number | null, max: number | null, value: number | null) => {
  if (min == null && max == null) return null
  if (value == null) return false
  return (min == null || value >= min) && (max == null || value <= max)
}

export const CRITERIA: Criterion[] = [
  { label: "Age", weight: 20, matches: (p, _c, age) => inRange(p.age_min, p.age_max, age) },
  { label: "Religion", weight: 15, matches: (p, c) => inList(p.religion_ids, c.religion_id) },
  { label: "Country", weight: 15, matches: (p, c) => inList(p.countries, c.current_country) },
  { label: "District", weight: 10, matches: (p, c) => inList(p.districts, c.current_district) },
  { label: "Community", weight: 10, matches: (p, c) => inList(p.community_ids, c.community_id) },
  { label: "Education", weight: 10, matches: (p, c) => inList(p.education_levels, c.qualification_level) },
  { label: "Marital Status", weight: 10, matches: (p, c) => inList(p.marital_statuses, c.marital_status) },
  { label: "Occupation", weight: 5, matches: (p, c) => inList(p.occupations, c.occupation) },
  { label: "Height", weight: 5, matches: (p, c) => inRange(p.height_min_cm, p.height_max_cm, c.height_cm) },
]

export function ageOn(dob: string | null, today = new Date()) {
  if (!dob) return null
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return null
  let age = today.getUTCFullYear() - birth.getUTCFullYear()
  const m = today.getUTCMonth() - birth.getUTCMonth()
  if (m < 0 || (m === 0 && today.getUTCDate() < birth.getUTCDate())) age--
  return age
}

/** Scores one candidate 0–100 against the preferences the member actually set. */
export function scoreCandidate(prefs: PartnerPreferences | null, candidate: MatchCandidate, today = new Date()) {
  const age = ageOn(candidate.date_of_birth, today)
  let applicable = 0
  let earned = 0
  const matched: string[] = []
  const different: string[] = []

  for (const c of CRITERIA) {
    const result = prefs ? c.matches(prefs, candidate, age) : null
    if (result === null) continue
    applicable += c.weight
    if (result) {
      earned += c.weight
      matched.push(c.label)
    } else {
      different.push(`Preferred ${c.label}`)
    }
  }

  return {
    match_score: applicable === 0 ? 0 : Math.round((earned * 100) / applicable),
    matched_criteria: matched,
    different_criteria: different,
    hasPreferences: applicable > 0,
  }
}

const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)

export function toMatchCandidate(row: any): MatchCandidate {
  const photos = (row.profile_photos ?? []).filter((ph: any) => ph.visibility !== "hidden")
  const photo = photos.find((ph: any) => ph.is_primary) ?? photos[0]
  return {
      profile_id: row.id,
      public_id: row.public_id,
      first_name: row.first_name,
      last_name: row.last_name,
      gender: row.gender,
      date_of_birth: row.date_of_birth,
      height_cm: row.height_cm,
      marital_status: row.marital_status,
      religion_id: row.religion_id,
      community_id: row.community_id,
      current_country: row.current_country,
      current_district: row.current_district,
      current_city: row.current_city,
      qualification_level: one(row.profile_education)?.qualification_level ?? null,
      occupation: one(row.profile_employment)?.occupation ?? null,
      photo_object_key: photo?.object_key ?? null,
    }

}

/**
 * Ranked matches for a profile: verified, active, searchable members of the
 * opposite gender, best score first. Returns only fields safe to show members.
 */
export async function getProfileMatches(profileId: string, { limit = 12, offset = 0 } = {}) {
  const supabase = createAdminClient()

  const [{ data: me }, { data: prefs }] = await Promise.all([
    supabase.from("profiles").select("id, gender").eq("id", profileId).maybeSingle(),
    supabase.from("partner_preferences").select("*").eq("profile_id", profileId).maybeSingle(),
  ])
  if (!me?.gender) return { matches: [] as ProfileMatch[], total: 0, hasPreferences: false }

  const { data: rows, error } = await supabase
    .from("profiles")
    .select(`
      id, public_id, first_name, last_name, gender, date_of_birth, height_cm, marital_status,
      religion_id, community_id, current_country, current_district, current_city,
      profile_education(qualification_level),
      profile_employment(occupation),
      profile_photos(object_key, is_primary, visibility)
    `)
    .neq("id", profileId)
    .eq("verification_status", "verified")
    .eq("account_status", "active")
    .eq("searchable", true)
    .not("gender", "is", null)
    .neq("gender", me.gender)

  if (error) throw error

  let hasPreferences = false
  const scored: ProfileMatch[] = (rows ?? []).map((r: any) => {
    const candidate = toMatchCandidate(r)
    const { hasPreferences: h, ...score } = scoreCandidate(prefs as PartnerPreferences | null, candidate)
    hasPreferences = hasPreferences || h
    return { ...candidate, ...score }
  })

  scored.sort((a, b) => b.match_score - a.match_score || a.public_id.localeCompare(b.public_id))
  return { matches: scored.slice(offset, offset + limit), total: scored.length, hasPreferences }
}
