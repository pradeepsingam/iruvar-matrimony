import { createAdminClient } from "@/lib/supabase/admin"
import { getFeaturedProfileIds } from "@/lib/featured-profiles"
import { mediaUrl } from "@/lib/media-url"

export interface HomepageMemberProfile {
  id: string
  public_id: string
  first_name: string | null
  last_name: string | null
  gender: string | null
  age: number | null
  height_cm: number | null
  mother_tongue: string | null
  location: string | null
  city: string | null
  district: string | null
  country: string | null
  religion: string | null
  community: string | null
  occupation: string | null
  education: string | null
  bio: string | null
  photo_url: string | null
}

export async function getHomepageFeaturedProfiles(): Promise<HomepageMemberProfile[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return []
  const featuredIds = await getFeaturedProfileIds()
  if (!featuredIds || featuredIds.length === 0) {
    return []
  }

  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from("profiles")
    .select(`
      id,
      public_id,
      gender,
      first_name,
      last_name,
      date_of_birth,
      height_cm,
      mother_tongue,
      current_city,
      current_district,
      current_country,
      hometown,
      bio,
      verification_status,
      account_status,
      ref_religions:religion_id(name),
      ref_communities:community_id(name),
      profile_photos(id, object_key, is_primary, visibility),
      profile_education(qualification_level, degree),
      profile_employment(occupation, job_title)
    `)
    .in("id", featuredIds)
    .neq("account_status", "deleted")

  if (error || !data) {
    console.error("Error fetching homepage featured profiles:", error)
    return []
  }

  const calculateAge = (dob: string | null) => {
    if (!dob) return null
    const diffMs = Date.now() - new Date(dob).getTime()
    const ageDt = new Date(diffMs)
    return Math.abs(ageDt.getUTCFullYear() - 1970)
  }

  return data.map((p: any) => {
    const age = calculateAge(p.date_of_birth)
    
    // Primary visible photo (skip hidden ones)
    const visiblePhotos = (p.profile_photos || []).filter((ph: any) => ph.visibility !== "hidden")
    const primaryPhoto = visiblePhotos.find((ph: any) => ph.is_primary) || visiblePhotos[0]
    const photo_url = primaryPhoto?.object_key ? mediaUrl(primaryPhoto.object_key) : null

    // Location formatting
    const locationParts = [p.current_city, p.current_country || p.hometown].filter(Boolean)
    const location = locationParts.length > 0 ? locationParts.join(", ") : null

    // Religion & community
    const religion = p.ref_religions?.name || null
    const community = p.ref_communities?.name || null

    // Education & Occupation
    const edu = p.profile_education?.[0]
    const education = edu?.degree || edu?.qualification_level || null

    const emp = p.profile_employment?.[0]
    const occupation = emp?.occupation || emp?.job_title || null

    return {
      id: p.id,
      public_id: p.public_id,
      first_name: p.first_name,
      last_name: p.last_name,
      gender: p.gender,
      age,
      height_cm: p.height_cm,
      mother_tongue: p.mother_tongue,
      location,
      city: p.current_city,
      district: p.current_district,
      country: p.current_country,
      religion,
      community,
      occupation,
      education,
      bio: p.bio,
      photo_url
    }
  })
}
