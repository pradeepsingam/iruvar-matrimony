import { createAdminClient } from "@/lib/supabase/admin"

// Loads and saves the full editable profile (used by admin Edit Profile and member My Profile).
// Location lives on `profiles`; occupation/employment on `profile_employment`;
// lifestyle on `partner_preferences`.

type Row = Record<string, unknown>
const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)
const text = (v: unknown) => (v == null ? "" : String(v))
const orNull = (v: unknown) => (v != null && String(v).trim() !== "" ? String(v).trim() : null)

export async function loadProfileForEdit(profileId: string) {
  const supabase = createAdminClient()

  const fetchRef = async (table: string) => {
    const { data, error } = await supabase.from(table).select("*").order("name")
    return error ? [] : data ?? []
  }

  const [{ data: profile }, education, employment, family, horoscope, prefs, ...refs] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", profileId).maybeSingle(),
    supabase.from("profile_education").select("*").eq("profile_id", profileId).order("created_at", { ascending: false }).limit(1),
    supabase.from("profile_employment").select("*").eq("profile_id", profileId).order("created_at", { ascending: false }).limit(1),
    supabase.from("profile_family").select("*").eq("profile_id", profileId).maybeSingle(),
    supabase.from("profile_horoscope").select("*").eq("profile_id", profileId).maybeSingle(),
    supabase.from("partner_preferences").select("diet_preferences, smoking_preference, drinking_preference").eq("profile_id", profileId).maybeSingle(),
    fetchRef("ref_religions"),
    fetchRef("ref_communities"),
    fetchRef("ref_denominations"),
    fetchRef("ref_countries"),
    fetchRef("ref_marital_statuses"),
    fetchRef("ref_mother_tongues"),
  ])
  if (!profile) return null

  const edu = one(education.data as Row[] | null)
  const emp = one(employment.data as Row[] | null)
  const fam = family.data as Row | null
  const hor = horoscope.data as Row | null
  const pref = prefs.data as Row | null

  const initialData: Row = {
    ...profile,
    current_country: text(profile.current_country),
    current_district: text(profile.current_district),
    current_city: text(profile.current_city),
    hometown: text(profile.hometown),
    family_origin: text(profile.family_origin),
    qualification_level: text(edu?.qualification_level),
    degree: text(edu?.degree),
    institution: text(edu?.institution),
    employment_status: text(emp?.employment_status),
    occupation: text(emp?.occupation),
    father_status: text(fam?.father_status),
    father_occupation: text(fam?.father_occupation),
    mother_status: text(fam?.mother_status),
    mother_occupation: text(fam?.mother_occupation),
    siblings_count: text(fam?.siblings_count),
    family_values: text(fam?.family_values),
    family_description: text(fam?.family_description),
    diet: text((pref?.diet_preferences as string[] | null)?.[0]),
    smoking: text(pref?.smoking_preference),
    drinking: text(pref?.drinking_preference),
    birth_time: text(hor?.birth_time),
    birth_place: text(hor?.birth_place),
    rasi: text(hor?.rasi),
    nakshatra: text(hor?.nakshatra),
    dosham: text(hor?.dosham),
  }

  const [religions, communities, denominations, countries, marital_statuses, mother_tongues] = refs
  return {
    profile,
    initialData,
    refData: { religions, communities, denominations, countries, marital_statuses, mother_tongues },
  }
}

const PROFILE_KEYS = [
  "first_name", "last_name", "gender", "date_of_birth", "marital_status", "mother_tongue",
  "profile_created_for", "bio", "expectations_text",
  "religion_id", "community_id", "denomination_id", "sub_community",
  "current_country", "current_district", "current_city", "hometown", "family_origin",
] as const

/** Fields a member may not change themselves once registered. */
export const IDENTITY_KEYS = ["gender", "date_of_birth"] as const

/** Updates the latest row for the profile, or inserts one if there is none and any value is set. */
async function upsertSingleRow(table: "profile_education" | "profile_employment", profileId: string, values: Row): Promise<{ error?: string }> {
  const supabase = createAdminClient()
  const { data: existing, error: readError } = await supabase
    .from(table)
    .select("id")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })
    .limit(1)
  if (readError) return { error: readError.message }

  const row = existing?.[0]
  if (row) {
    const { error } = await supabase.from(table).update(values).eq("id", row.id)
    return error ? { error: error.message } : {}
  }
  if (Object.values(values).every((v) => v == null)) return {}
  const { error } = await supabase.from(table).insert({ profile_id: profileId, ...values })
  return error ? { error: error.message } : {}
}

/** Upserts a one-row-per-profile table, but doesn't create an empty row when nothing is set. */
async function upsertIfMeaningful(table: "profile_family" | "profile_horoscope", profileId: string, values: Row): Promise<{ error?: string }> {
  const supabase = createAdminClient()
  if (Object.values(values).every((v) => v == null)) {
    const { data: existing } = await supabase.from(table).select("profile_id").eq("profile_id", profileId).maybeSingle()
    if (!existing) return {}
  }
  const { error } = await supabase.from(table).upsert({ profile_id: profileId, ...values }, { onConflict: "profile_id" })
  return error ? { error: error.message } : {}
}

export async function saveProfileDetails(
  profileId: string,
  data: Row,
  { lockIdentity = false }: { lockIdentity?: boolean } = {}
): Promise<{ error?: string }> {
  const supabase = createAdminClient()

  const profileFields: Row = {}
  for (const key of PROFILE_KEYS) {
    if (lockIdentity && (IDENTITY_KEYS as readonly string[]).includes(key)) continue
    profileFields[key] = orNull(data[key])
  }
  const height = Number(data.height_cm)
  profileFields.height_cm = Number.isFinite(height) && height > 0 ? Math.round(height) : null
  if (!lockIdentity && profileFields.gender == null) delete profileFields.gender

  const { error: profileError } = await supabase.from("profiles").update(profileFields).eq("id", profileId)
  if (profileError) return { error: profileError.message }

  // Update the existing education/employment row in place so fields this form
  // doesn't show (graduation year, job title, employer, income) are kept
  const eduRes = await upsertSingleRow("profile_education", profileId, {
    qualification_level: orNull(data.qualification_level),
    degree: orNull(data.degree),
    institution: orNull(data.institution),
  })
  if (eduRes.error) return eduRes

  const empRes = await upsertSingleRow("profile_employment", profileId, {
    employment_status: orNull(data.employment_status),
    occupation: orNull(data.occupation),
  })
  if (empRes.error) return empRes

  const siblings = Number(data.siblings_count)
  const { error: famError } = await upsertIfMeaningful(
    "profile_family",
    profileId,
    {
      father_status: orNull(data.father_status),
      father_occupation: orNull(data.father_occupation),
      mother_status: orNull(data.mother_status),
      mother_occupation: orNull(data.mother_occupation),
      siblings_count: data.siblings_count !== "" && Number.isFinite(siblings) ? siblings : null,
      family_values: orNull(data.family_values),
      family_description: orNull(data.family_description),
    }
  )
  if (famError) return { error: famError }

  const { error: horError } = await upsertIfMeaningful(
    "profile_horoscope",
    profileId,
    {
      birth_time: orNull(data.birth_time),
      birth_place: orNull(data.birth_place),
      rasi: orNull(data.rasi),
      nakshatra: orNull(data.nakshatra),
      dosham: orNull(data.dosham),
    }
  )
  if (horError) return { error: horError }

  const { error: lifeError } = await supabase.from("partner_preferences").upsert(
    {
      profile_id: profileId,
      diet_preferences: orNull(data.diet) ? [orNull(data.diet)] : [],
      smoking_preference: orNull(data.smoking),
      drinking_preference: orNull(data.drinking),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "profile_id" }
  )
  if (lifeError) return { error: lifeError.message }

  return {}
}
