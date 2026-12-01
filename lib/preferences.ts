const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val)

const positiveOrNull = (v: unknown) => {
  const num = Number(v)
  return isNaN(num) || num <= 0 ? null : num
}

/** Normalises submitted partner preferences into a partner_preferences row. */
export function cleanPreferences(profileId: string, data: Record<string, unknown> | null | undefined) {
  const clean: Record<string, unknown> = { profile_id: profileId, updated_at: new Date().toISOString() }
  if (!data) return clean

  for (const key of ["age_min", "age_max", "height_min_cm", "height_max_cm"] as const) {
    if (data[key] !== undefined) clean[key] = positiveOrNull(data[key])
  }
  for (const key of ["religion_ids", "community_ids"] as const) {
    if (Array.isArray(data[key])) clean[key] = (data[key] as unknown[]).filter((id): id is string => typeof id === "string" && isUuid(id))
  }
  for (const key of ["mother_tongues", "countries"] as const) {
    if (Array.isArray(data[key])) clean[key] = (data[key] as unknown[]).filter((v): v is string => typeof v === "string" && v.trim().length > 0)
  }
  return clean
}
