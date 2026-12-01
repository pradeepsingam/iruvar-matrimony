// Columns a member-facing profile card needs. Location lives on `profiles`,
// occupation on `profile_employment`, religion/community via their ref tables.
export const PROFILE_CARD_FIELDS = `
  id, public_id, gender, date_of_birth, height_cm, marital_status,
  current_country, current_district, current_city,
  religion:ref_religions(name),
  community:ref_communities(name),
  profile_employment(occupation),
  profile_photos(object_key, is_primary, visibility)
`
