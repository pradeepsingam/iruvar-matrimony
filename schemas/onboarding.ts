import { z } from "zod"

export const step1PersonalSchema = z.object({
  profile_created_for: z.string().optional().nullable().or(z.literal('')),
  gender: z.string().optional().nullable().or(z.literal('')),
  first_name: z.string().optional().nullable().or(z.literal('')),
  last_name: z.string().optional().nullable().or(z.literal('')),
  date_of_birth: z.string().optional().nullable().or(z.literal('')),
  marital_status: z.string().optional().nullable().or(z.literal('')),
  height_cm: z.coerce.number().optional().nullable().or(z.literal('')),
  mother_tongue: z.string().optional().nullable().or(z.literal('')),
})

export const step2ReligionSchema = z.object({
  religion_id: z.string().optional().nullable().or(z.literal('')),
  denomination_id: z.string().optional().nullable().or(z.literal('')),
  community_id: z.string().optional().nullable().or(z.literal('')),
  sub_community: z.string().optional().nullable().or(z.literal('')),
})

export const step3LocationSchema = z.object({
  current_country: z.string().optional().nullable().or(z.literal('')),
  current_district: z.string().optional().nullable().or(z.literal('')),
  current_city: z.string().optional().nullable().or(z.literal('')),
  hometown: z.string().optional().nullable().or(z.literal('')),
  family_origin: z.string().optional().nullable().or(z.literal('')),
})

export const step4EducationCareerSchema = z.object({
  qualification_level: z.string().optional().nullable().or(z.literal('')),
  degree: z.string().optional().nullable().or(z.literal('')),
  institution: z.string().optional().nullable().or(z.literal('')),
  employment_status: z.string().optional().nullable().or(z.literal('')),
  occupation: z.string().optional().nullable().or(z.literal('')),
  job_title: z.string().optional().nullable().or(z.literal('')),
  industry: z.string().optional().nullable().or(z.literal('')),
  employer: z.string().optional().nullable().or(z.literal('')),
  work_country: z.string().optional().nullable().or(z.literal('')),
  work_city: z.string().optional().nullable().or(z.literal('')),
  income_range: z.string().optional().nullable().or(z.literal('')),
  income_visibility: z.string().optional().nullable().default("hidden"),
})

export const step5FamilySchema = z.object({
  father_status: z.string().optional().nullable().or(z.literal('')),
  father_occupation: z.string().optional().nullable().or(z.literal('')),
  mother_status: z.string().optional().nullable().or(z.literal('')),
  mother_occupation: z.string().optional().nullable().or(z.literal('')),
  siblings_count: z.coerce.number().optional().nullable().or(z.literal('')).default(0),
  family_location: z.string().optional().nullable().or(z.literal('')),
  family_values: z.string().optional().nullable().or(z.literal('')),
  family_description: z.string().optional().nullable().or(z.literal('')),
})

export const step6LifestyleSchema = z.object({
  diet: z.string().optional().nullable().or(z.literal('')),
  smoking: z.string().optional().nullable().or(z.literal('')),
  drinking: z.string().optional().nullable().or(z.literal('')),
})

export const step7HoroscopeSchema = z.object({
  birth_date: z.string().optional().nullable().or(z.literal('')),
  birth_time: z.string().optional().nullable().or(z.literal('')),
  birth_place: z.string().optional().nullable().or(z.literal('')),
  rasi: z.string().optional().nullable().or(z.literal('')),
  nakshatra: z.string().optional().nullable().or(z.literal('')),
  dosham: z.string().optional().nullable().or(z.literal('')),
})

export const step8AboutSchema = z.object({
  bio: z.string().optional().nullable().or(z.literal('')),
  expectations_text: z.string().optional().nullable().or(z.literal('')),
})

export const step9PreferencesSchema = z.object({
  age_min: z.coerce.number().optional().nullable().or(z.literal('')),
  age_max: z.coerce.number().optional().nullable().or(z.literal('')),
  height_min_cm: z.coerce.number().optional().nullable().or(z.literal('')),
  height_max_cm: z.coerce.number().optional().nullable().or(z.literal('')),
  marital_statuses: z.array(z.string()).default([]),
  religion_ids: z.array(z.string()).default([]),
  community_ids: z.array(z.string()).default([]),
  countries: z.array(z.string()).default([]),
  districts: z.array(z.string()).default([]),
  education_levels: z.array(z.string()).default([]),
  occupations: z.array(z.string()).default([]),
  mother_tongues: z.array(z.string()).default([]),
  relocation_preference: z.string().optional().nullable(),
  horoscope_required: z.boolean().default(false),
  diet_preferences: z.array(z.string()).default([]),
  smoking_preference: z.string().optional().nullable(),
  drinking_preference: z.string().optional().nullable(),
})

// Step 10 is Photos which is mostly managed via file uploads, but we track completion.
// Step 11 is Final Review & Submit.
