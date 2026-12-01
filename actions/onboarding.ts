"use server"

import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/permissions"
import { revalidatePath } from "next/cache"

async function getSupabase() {
  const auth = await requireAdmin()
  if (auth) return createAdminClient()
  return await createClient()
}

// A generic function to update the registration step
async function advanceStep(profileId: string, step: number) {
  const supabase = await getSupabase()
  await supabase
    .from("profiles")
    .update({ registration_step: step })
    .eq("id", profileId)
}

export async function saveStep1(profileId: string, data: any) {
  const supabase = await getSupabase()
  const cleanData: any = {}
  for (const [key, val] of Object.entries(data || {})) {
    if (val === "" || val === undefined || val === null) {
      cleanData[key] = null
    } else if (key === "height_cm") {
      const num = Number(val)
      cleanData[key] = isNaN(num) || num <= 0 ? null : num
    } else {
      cleanData[key] = val
    }
  }

  if (Object.keys(cleanData).length > 0) {
    const { error } = await supabase.from("profiles").update(cleanData).eq("id", profileId)
    if (error) return { error: error.message }
  }
  await advanceStep(profileId, 2)
  return { success: true }
}

export async function saveStep2(profileId: string, data: any) {
  const supabase = await getSupabase()
  
  const updateData: any = {}
  if (data?.religion_id && String(data.religion_id).trim() !== "") updateData.religion_id = data.religion_id
  if (data?.denomination_id && String(data.denomination_id).trim() !== "") updateData.denomination_id = data.denomination_id
  if (data?.community_id && String(data.community_id).trim() !== "") updateData.community_id = data.community_id
  if (data?.sub_community && String(data.sub_community).trim() !== "") updateData.sub_community = data.sub_community
  
  if (Object.keys(updateData).length > 0) {
    const { error } = await supabase.from("profiles").update(updateData).eq("id", profileId)
    if (error) return { error: error.message }
  }
  await advanceStep(profileId, 3)
  return { success: true }
}

export async function saveStep3(profileId: string, data: any) {
  const supabase = await getSupabase()
  const cleanData: any = {}
  for (const [key, val] of Object.entries(data || {})) {
    if (val && String(val).trim() !== "") {
      cleanData[key] = val
    }
  }
  if (Object.keys(cleanData).length > 0) {
    const { error } = await supabase.from("profiles").update(cleanData).eq("id", profileId)
    if (error) return { error: error.message }
  }
  await advanceStep(profileId, 4)
  return { success: true }
}

export async function saveStep4(profileId: string, data: any) {
  const supabase = await getSupabase()
  
  if (data?.qualification_level || data?.degree || data?.institution) {
    await supabase.from("profile_education").delete().eq("profile_id", profileId)
    await supabase.from("profile_education").insert({
      profile_id: profileId,
      qualification_level: data?.qualification_level || null,
      degree: data?.degree || null,
      institution: data?.institution || null,
    })
  }

  if (data?.employment_status || data?.occupation || data?.job_title || data?.employer) {
    await supabase.from("profile_employment").delete().eq("profile_id", profileId)
    await supabase.from("profile_employment").insert({
      profile_id: profileId,
      employment_status: data?.employment_status || null,
      occupation: data?.occupation || null,
      job_title: data?.job_title || null,
      industry: data?.industry || null,
      employer: data?.employer || null,
      income_range: data?.income_range || null,
      income_visibility: data?.income_visibility || "hidden",
    })
  }

  await advanceStep(profileId, 5)
  return { success: true }
}

export async function saveStep5(profileId: string, data: any) {
  const supabase = await getSupabase()
  
  const hasData = Object.keys(data || {}).some(k => data[k] !== "" && data[k] !== undefined && data[k] !== null)
  if (hasData) {
    await supabase.from("profile_family").delete().eq("profile_id", profileId)
    const cleanData: any = { profile_id: profileId }
    for (const [k, v] of Object.entries(data || {})) {
      if (k === "siblings_count") {
        const num = Number(v)
        cleanData[k] = isNaN(num) ? 0 : num
      } else {
        cleanData[k] = v && String(v).trim() !== "" ? v : null
      }
    }
    const { error } = await supabase.from("profile_family").insert(cleanData)
    if (error) return { error: error.message }
  }
  
  await advanceStep(profileId, 6)
  return { success: true }
}

export async function saveStep6(profileId: string, data: any) {
  const supabase = await getSupabase()
  const cleanData: any = { profile_id: profileId }
  let hasData = false
  if (data?.diet && String(data.diet).trim() !== "") {
    cleanData.diet_preferences = [data.diet]
    hasData = true
  }
  if (data?.smoking && String(data.smoking).trim() !== "") {
    cleanData.smoking_preference = data.smoking
    hasData = true
  }
  if (data?.drinking && String(data.drinking).trim() !== "") {
    cleanData.drinking_preference = data.drinking
    hasData = true
  }

  if (hasData) {
    await supabase.from("partner_preferences").upsert(cleanData, { onConflict: "profile_id" })
  }
  await advanceStep(profileId, 7)
  return { success: true }
}

export async function saveStep7(profileId: string, data: any) {
  const supabase = await getSupabase()
  
  const hasData = Object.keys(data || {}).some(k => data[k] !== "" && data[k] !== undefined && data[k] !== null)
  if (hasData) {
    await supabase.from("profile_horoscope").delete().eq("profile_id", profileId)
    const cleanData: any = { profile_id: profileId }
    for (const [k, v] of Object.entries(data || {})) {
      cleanData[k] = v && String(v).trim() !== "" ? v : null
    }
    const { error } = await supabase.from("profile_horoscope").insert(cleanData)
    if (error) return { error: error.message }
  }
  
  await advanceStep(profileId, 8)
  return { success: true }
}

export async function saveStep8(profileId: string, data: any) {
  const supabase = await getSupabase()
  const cleanData: any = {}
  if (data?.bio && String(data.bio).trim() !== "") cleanData.bio = data.bio
  if (data?.expectations_text && String(data.expectations_text).trim() !== "") cleanData.expectations_text = data.expectations_text
  
  if (Object.keys(cleanData).length > 0) {
    const { error } = await supabase.from("profiles").update(cleanData).eq("id", profileId)
    if (error) return { error: error.message }
  }
  await advanceStep(profileId, 9)
  return { success: true }
}

export async function saveStep9(profileId: string, data: any) {
  const supabase = await getSupabase()
  const hasData = Object.keys(data || {}).some(k => data[k] !== "" && data[k] !== undefined && data[k] !== null)
  if (hasData) {
    const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val)
    const cleanData: any = { profile_id: profileId, updated_at: new Date().toISOString() }
    for (const [k, v] of Object.entries(data || {})) {
      if (k === "religion_ids" || k === "community_ids") {
        if (Array.isArray(v)) {
          cleanData[k] = v.filter(item => typeof item === "string" && isUuid(item))
        } else if (typeof v === "string" && isUuid(v)) {
          cleanData[k] = [v]
        } else {
          cleanData[k] = []
        }
      } else if (k === "countries" || k === "mother_tongues") {
        if (Array.isArray(v)) {
          cleanData[k] = v.filter(item => typeof item === "string" && item.trim().length > 0)
        } else if (typeof v === "string" && v.trim().length > 0) {
          cleanData[k] = [v]
        } else {
          cleanData[k] = []
        }
      } else if (Array.isArray(v)) {
        cleanData[k] = v
      } else if (k === "age_min" || k === "age_max" || k === "height_min_cm" || k === "height_max_cm") {
        const num = Number(v)
        cleanData[k] = isNaN(num) || num <= 0 ? null : num
      } else if (typeof v === "number" || typeof v === "boolean") {
        cleanData[k] = v
      } else {
        cleanData[k] = v && String(v).trim() !== "" ? v : null
      }
    }
    const { error } = await supabase.from("partner_preferences").upsert(cleanData, { onConflict: "profile_id" })
    if (error) return { error: error.message }
  }
  await advanceStep(profileId, 10)
  return { success: true }
}

export async function saveStep10(profileId: string) {
  await advanceStep(profileId, 11)
  return { success: true }
}

export async function submitProfile(profileId: string) {
  const supabase = await getSupabase()
  const { error } = await supabase.from("profiles").update({
    registration_status: 'completed',
    verification_status: 'admin_pending',
    registration_completed_at: new Date().toISOString(),
    searchable: true
  }).eq("id", profileId)
  
  if (error) return { error: error.message }
  
  // Revalidate layout/dashboard so user sees new status
  revalidatePath("/")
  return { success: true }
}
