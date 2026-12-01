"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  step1PersonalSchema, step2ReligionSchema, step3LocationSchema,
  step4EducationCareerSchema, step5FamilySchema, step6LifestyleSchema,
  step7HoroscopeSchema, step8AboutSchema, step9PreferencesSchema
} from "@/schemas/onboarding"
import * as actions from "@/actions/onboarding"
import { uploadProfilePhotoAction, uploadHoroscopeAction } from "@/actions/media"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface OnboardingWizardProps {
  profileId: string;
  initialStep: number;
  referenceData: {
    religions: any[];
    communities: any[];
    countries: any[];
  };
  initialData?: any;
}

export function OnboardingWizard({ profileId, initialStep, referenceData, initialData }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(initialStep > 0 ? initialStep : 1)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleNext = async (action: Function, data: any) => {
    setIsSaving(true)
    setError(null)
    const res = await action(profileId, data)
    setIsSaving(false)
    if (res.error) {
      setError(res.error)
    } else {
      setCurrentStep(s => s + 1)
      window.scrollTo(0, 0)
    }
  }

  const handleBack = () => setCurrentStep(s => s - 1)

  return (
    <div className="max-w-2xl mx-auto p-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-sm">
      <div className="mb-8">
        <h2 className="text-2xl font-serif text-[var(--color-primary)] font-bold">Step {currentStep} of 11</h2>
        <div className="w-full bg-gray-200 h-1 mt-2">
          <div className="bg-[var(--color-primary)] h-1 transition-all" style={{ width: `${(currentStep / 11) * 100}%` }}></div>
        </div>
      </div>

      {error && <div className="mb-6 p-3 bg-red-50 text-red-700 text-sm border border-red-200 rounded-sm">{error}</div>}

      {currentStep === 1 && <Step1Personal defaultValues={initialData} refData={referenceData} onNext={(d: any) => handleNext(actions.saveStep1, d)} />}
      {currentStep === 2 && <Step2Religion defaultValues={initialData} refData={referenceData} onNext={(d: any) => handleNext(actions.saveStep2, d)} onBack={handleBack} />}
      {currentStep === 3 && <Step3Location defaultValues={initialData} refData={referenceData} onNext={(d: any) => handleNext(actions.saveStep3, d)} onBack={handleBack} />}
      {currentStep === 4 && <Step4Education defaultValues={initialData} onNext={(d: any) => handleNext(actions.saveStep4, d)} onBack={handleBack} />}
      {currentStep === 5 && <Step5Family defaultValues={initialData} onNext={(d: any) => handleNext(actions.saveStep5, d)} onBack={handleBack} />}
      {currentStep === 6 && <Step6Lifestyle defaultValues={initialData} onNext={(d: any) => handleNext(actions.saveStep6, d)} onBack={handleBack} />}
      {currentStep === 7 && <Step7Horoscope profileId={profileId} defaultValues={initialData} onNext={(d: any) => handleNext(actions.saveStep7, d)} onBack={handleBack} />}
      {currentStep === 8 && <Step8About defaultValues={initialData} onNext={(d: any) => handleNext(actions.saveStep8, d)} onBack={handleBack} />}
      {currentStep === 9 && <Step9Preferences defaultValues={initialData} refData={referenceData} onNext={(d: any) => handleNext(actions.saveStep9, d)} onBack={handleBack} />}
      {currentStep === 10 && <Step10Photos profileId={profileId} onNext={() => handleNext(actions.saveStep10, {})} onBack={handleBack} />}
      {currentStep === 11 && <Step11Review profileId={profileId} onBack={handleBack} isSaving={isSaving} setIsSaving={setIsSaving} />}
    </div>
  )
}

// ---- STEP 1 ----
function Step1Personal({ defaultValues, refData, onNext }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step1PersonalSchema), defaultValues })
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Personal Details</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Profile Created For (Optional)</Label>
          <Select {...register("profile_created_for")}>
            <option value="">Select (or skip)...</option>
            <option value="Self">Self</option>
            <option value="Son">Son</option>
            <option value="Daughter">Daughter</option>
            <option value="Brother">Brother</option>
            <option value="Sister">Sister</option>
            <option value="Relative">Relative</option>
          </Select>
        </div>
        <div>
          <Label>Gender (Optional)</Label>
          <Select {...register("gender")}>
            <option value="">Select (or skip)...</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </Select>
        </div>
        <div>
          <Label>First Name</Label>
          <Input {...register("first_name")} placeholder="First name" />
        </div>
        <div>
          <Label>Last Name</Label>
          <Input {...register("last_name")} placeholder="Last name" />
        </div>
        <div>
          <Label>Date of Birth</Label>
          <Input type="date" {...register("date_of_birth")} />
        </div>
        <div>
          <Label>Marital Status</Label>
          <Select {...register("marital_status")}>
            <option value="">Select (or skip)...</option>
            {refData.marital_statuses?.map((opt: any) => (
              <option key={opt.id} value={opt.name}>{opt.name}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Height (cm)</Label>
          <Input type="number" {...register("height_cm")} placeholder="e.g. 165" />
        </div>
        <div>
          <Label>Mother Tongue</Label>
          <Select {...register("mother_tongue")}>
            <option value="">Select (or skip)...</option>
            {refData.mother_tongues?.map((opt: any) => (
              <option key={opt.id} value={opt.name}>{opt.name}</option>
            ))}
          </Select>
        </div>
      </div>
      <div className="flex justify-end items-center gap-2 pt-4">
        <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
        <Button type="submit">Continue</Button>
      </div>
    </form>
  )
}

// ---- STEP 2 ----
function Step2Religion({ defaultValues, refData, onNext, onBack }: any) {
  const { register, handleSubmit, watch } = useForm({
    resolver: zodResolver(step2ReligionSchema),
    defaultValues: {
      religion_id: defaultValues?.religion_id || "",
      denomination_id: defaultValues?.denomination_id || "",
      community_id: defaultValues?.community_id || "",
      sub_community: defaultValues?.sub_community || "",
    }
  })

  const selectedReligion = watch("religion_id")

  const religions = (refData?.religions && refData.religions.length > 0) ? refData.religions : [
    { id: "1dedd02c-e298-4156-a7c1-018f48d18197", name: "Hinduism" },
    { id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Christianity" },
    { id: "d474756e-0a69-4a19-9b2d-b8fe32413b49", name: "Islam" },
    { id: "39c8bb33-1c2d-4c0c-b8d7-2c752b5efd7e", name: "Buddhism" },
    { id: "7e24e5e4-1d12-4d27-a233-6b261d129c7c", name: "Jainism" },
    { id: "ceee2104-576d-4a45-aad3-ef5a34c587be", name: "Not Religious / Spiritual" },
    { id: "c2e97b8d-5c25-44b8-a75f-5d0a19636715", name: "Other" },
  ]

  const communities = (refData?.communities && refData.communities.length > 0) ? refData.communities : [
    { id: "4bd4b777-580b-4c8e-a1e0-51482f6ab0d1", name: "Vellalar" },
    { id: "bfe4967f-7f14-420c-b450-5270b565fe0e", name: "Karaiyar" },
    { id: "77bb0431-cafa-450a-bdc2-3970ed532b49", name: "Mukkuvar" },
    { id: "2e4db696-3960-45d8-a7b1-3b1bc24ddbca", name: "Chettiar" },
    { id: "cb560ee1-df30-436d-9ce3-dcb0c97c0e06", name: "Brahmin" },
    { id: "3143a5c9-27a3-49fb-b4a7-5bbfe4e8a767", name: "Viswakarma" },
    { id: "c161ddee-8911-4b76-9641-aff50e9c7934", name: "Nadar" },
    { id: "7c8869ce-67b9-43a2-b4f8-3f5452137697", name: "Pillai" },
    { id: "37e2a352-df41-449b-bbd0-9420c4a1cab9", name: "Any / Open to all" },
    { id: "a64fd53c-c768-4a17-a10b-63a61843822f", name: "Other" },
  ]

  const allDenominations = (refData?.denominations && refData.denominations.length > 0) ? refData.denominations : [
    { id: "1be9223b-6e82-431a-9d3c-9b12336d0fdb", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Roman Catholic" },
    { id: "186f5fca-9bb9-4af0-bd1b-6139497e6131", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Protestant" },
    { id: "a55a8a57-a607-4744-a32f-351adb507948", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Pentecostal" },
    { id: "acfdcbef-2089-4faa-b3f2-bf75dc9fc58f", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Church of South India (CSI)" },
    { id: "682f7a38-f482-453b-9bd4-3afdb0ddb801", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Seventh-day Adventist" },
    { id: "0b8c0046-1270-4db1-9d5d-3660f3e28378", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Other Christian" },
  ]

  const denominations = allDenominations.filter(
    (d: any) => !selectedReligion || !d.religion_id || d.religion_id === selectedReligion
  )

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Religion & Community</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Religion (Optional)</Label>
          <Select {...register("religion_id")}>
            <option value="">Select (or skip)...</option>
            {religions.map((r: any) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </Select>
        </div>
        <div>
          <Label>Denomination (Optional)</Label>
          <Select {...register("denomination_id")}>
            <option value="">Select (or skip)...</option>
            {denominations.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
        </div>
        <div>
          <Label>Community (Optional)</Label>
          <Select {...register("community_id")}>
            <option value="">Select (or skip)...</option>
            {communities.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </div>
        <div>
          <Label>Sub Community (Optional)</Label>
          <Input {...register("sub_community")} placeholder="e.g. Sub-caste / Clan (optional)" />
        </div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onNext({ religion_id: null, denomination_id: null, community_id: null, sub_community: null })}
          >
            Skip
          </Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 3 ----
function Step3Location({ defaultValues, refData, onNext, onBack }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step3LocationSchema), defaultValues })

  const countries = (refData?.countries && refData.countries.length > 0) ? refData.countries : [
    { id: "8ad05012-f66d-4ee0-a57a-46cfeb50cf3d", name: "Sri Lanka" },
    { id: "cb675406-a0ef-43d7-8eb9-6d147e24dcc6", name: "Canada" },
    { id: "a55fc5d0-58e3-4dd9-9330-825477e35722", name: "United Kingdom" },
    { id: "b944e5c7-bb32-4d9b-8e3f-98f98908315d", name: "Australia" },
    { id: "9449f0e1-d499-4994-86ae-72eb9987835d", name: "India" },
    { id: "e5fe34ee-5501-4cae-bdc0-a78aac297467", name: "United States" },
    { id: "3c1febc6-162b-4dc4-baa7-ce40f0594240", name: "France" },
    { id: "2ee4df1d-6171-4356-8f21-cb12422362bf", name: "Germany" },
    { id: "f194b642-1e11-4e79-b82c-23f945f3780b", name: "Switzerland" },
  ]

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Location</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Current Country</Label>
          <Select {...register("current_country")}>
            <option value="">Select (or skip)...</option>
            {countries.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </Select>
        </div>
        <div>
          <Label>Current District/State</Label>
          <Input {...register("current_district")} placeholder="e.g. Northern Province" />
        </div>
        <div>
          <Label>Current City</Label>
          <Input {...register("current_city")} placeholder="e.g. Jaffna" />
        </div>
        <div>
          <Label>Hometown</Label>
          <Input {...register("hometown")} placeholder="e.g. Jaffna" />
        </div>
        <div className="col-span-2">
          <Label>Family Origin (Optional)</Label>
          <Input {...register("family_origin")} placeholder="e.g. Jaffna, Colombo, Batticaloa" />
        </div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 4 ----
function Step4Education({ defaultValues, onNext, onBack }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step4EducationCareerSchema), defaultValues })
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Education & Career</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Highest Qualification</Label>
          <Select {...register("qualification_level")}>
            <option value="">Select (or skip)...</option>
            <option value="Bachelors">Bachelors</option>
            <option value="Masters">Masters</option>
            <option value="Doctorate">Doctorate</option>
            <option value="Diploma">Diploma</option>
            <option value="High School">High School</option>
          </Select>
        </div>
        <div><Label>Degree Details</Label><Input {...register("degree")} placeholder="e.g. B.Sc in Computer Science" /></div>
        <div className="col-span-2"><Label>Institution</Label><Input {...register("institution")} placeholder="e.g. University of Moratuwa" /></div>

        <div className="col-span-2 pt-4 border-t border-[var(--color-border)]"><h4 className="font-semibold text-sm">Employment</h4></div>

        <div>
          <Label>Employment Status</Label>
          <Select {...register("employment_status")}>
            <option value="">Select (or skip)...</option>
            <option value="Employed">Employed Private Sector</option>
            <option value="Government">Employed Government Sector</option>
            <option value="Business">Business / Self-Employed</option>
            <option value="Not Working">Not Working</option>
            <option value="Student">Student</option>
          </Select>
        </div>
        <div><Label>Occupation</Label><Input {...register("occupation")} placeholder="e.g. Software Engineer" /></div>
        <div><Label>Job Title</Label><Input {...register("job_title")} placeholder="e.g. Senior Tech Lead" /></div>
        <div><Label>Employer / Company</Label><Input {...register("employer")} placeholder="e.g. Assista" /></div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 5 ----
function Step5Family({ defaultValues, onNext, onBack }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step5FamilySchema), defaultValues })
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Family Information</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>Father's Status</Label>
          <Select {...register("father_status")}>
            <option value="">Select (or skip)...</option>
            <option value="Employed">Employed</option>
            <option value="Retired">Retired</option>
            <option value="Business">Business</option>
            <option value="Passed Away">Passed Away</option>
          </Select>
        </div>
        <div><Label>Father's Occupation</Label><Input {...register("father_occupation")} /></div>
        <div>
          <Label>Mother's Status</Label>
          <Select {...register("mother_status")}>
            <option value="">Select (or skip)...</option>
            <option value="Housewife">Housewife</option>
            <option value="Employed">Employed</option>
            <option value="Retired">Retired</option>
            <option value="Passed Away">Passed Away</option>
          </Select>
        </div>
        <div><Label>Mother's Occupation</Label><Input {...register("mother_occupation")} /></div>
        <div><Label>Number of Siblings</Label><Input type="number" {...register("siblings_count")} placeholder="0" /></div>
        <div>
          <Label>Family Values</Label>
          <Select {...register("family_values")}>
            <option value="">Select (or skip)...</option>
            <option value="Orthodox">Orthodox</option>
            <option value="Traditional">Traditional</option>
            <option value="Moderate">Moderate</option>
            <option value="Liberal">Liberal</option>
          </Select>
        </div>
        <div className="col-span-2"><Label>About Family</Label><Textarea {...register("family_description")} placeholder="Brief family background (optional)..." /></div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 6 ----
function Step6Lifestyle({ defaultValues, onNext, onBack }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step6LifestyleSchema), defaultValues })
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Lifestyle Habits</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label>Diet</Label>
          <Select {...register("diet")}>
            <option value="">Select (or skip)...</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Non-Vegetarian">Non-Vegetarian</option>
            <option value="Eggetarian">Eggetarian</option>
            <option value="Vegan">Vegan</option>
          </Select>
        </div>
        <div>
          <Label>Smoking</Label>
          <Select {...register("smoking")}>
            <option value="">Select (or skip)...</option>
            <option value="No">No</option>
            <option value="Occasionally">Occasionally</option>
            <option value="Yes">Yes</option>
          </Select>
        </div>
        <div>
          <Label>Drinking</Label>
          <Select {...register("drinking")}>
            <option value="">Select (or skip)...</option>
            <option value="No">No</option>
            <option value="Socially">Socially</option>
            <option value="Yes">Yes</option>
          </Select>
        </div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 7 ----
function Step7Horoscope({ defaultValues, onNext, onBack, profileId }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step7HoroscopeSchema), defaultValues })
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (data: any) => {
    setIsUploading(true)
    setError(null)

    // If there is a file, upload it first
    if (file) {
      const formData = new FormData()
      formData.append("file", file)
      const res = await uploadHoroscopeAction(profileId, formData).catch(() => ({ error: "Upload failed. Please try a smaller file (max 5MB)." }))
      if (res.error) {
        setError(res.error)
        setIsUploading(false)
        return
      }
    }

    // Save the rest of the form data
    onNext(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Horoscope Details</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <p className="text-sm text-[var(--color-muted-text)]">Leave blank if not applicable.</p>

      {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><Label>Time of Birth</Label><Input type="time" {...register("birth_time")} /></div>
        <div><Label>Place of Birth</Label><Input {...register("birth_place")} /></div>
        <div>
          <Label>Rasi (Moon Sign)</Label>
          <Select {...register("rasi")}>
            <option value="">Select (or skip)...</option>
            <option value="Mesham">Mesham</option>
            <option value="Rishabam">Rishabam</option>
            <option value="Mithunam">Mithunam</option>
            <option value="Kadagam">Kadagam</option>
            <option value="Simmam">Simmam</option>
            <option value="Kanni">Kanni</option>
            <option value="Thulaam">Thulaam</option>
            <option value="Viruchigam">Viruchigam</option>
            <option value="Dhanusu">Dhanusu</option>
            <option value="Magaram">Magaram</option>
            <option value="Kumbam">Kumbam</option>
            <option value="Meenam">Meenam</option>
          </Select>
        </div>
        <div><Label>Nakshatra (Star)</Label><Input {...register("nakshatra")} placeholder="e.g. Rohini, Ashwini" /></div>
        <div className="col-span-2">
          <Label>Dosham</Label>
          <Select {...register("dosham")}>
            <option value="">Select (or skip)...</option>
            <option value="No Dosham">No Dosham</option>
            <option value="Chevvai Dosham">Chevvai Dosham</option>
            <option value="Sarpa Dosham">Sarpa Dosham</option>
          </Select>
        </div>
        <div className="col-span-2 pt-4 border-t border-[var(--color-border)]">
          <Label>Upload Horoscope Document (Optional)</Label>
          <div className="mt-2 p-4 border border-[var(--color-border)] rounded-sm bg-[var(--color-surface)]">
            <Input type="file" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <p className="text-xs text-[var(--color-muted-text)] mt-2">Stored securely in our private bucket. PDF, JPG, PNG.</p>
          </div>
        </div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack} disabled={isUploading}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})} disabled={isUploading}>Skip</Button>
          <Button type="submit" disabled={isUploading}>{isUploading ? "Saving..." : "Continue"}</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 8 ----
function Step8About({ defaultValues, onNext, onBack }: any) {
  const { register, handleSubmit } = useForm({ resolver: zodResolver(step8AboutSchema), defaultValues })
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">About You</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <Label>Profile Description (Bio)</Label>
          <Textarea {...register("bio")} placeholder="Describe your personality, interests, and lifestyle..." className="h-32" />
        </div>
        <div>
          <Label>Expectations (Optional)</Label>
          <Textarea {...register("expectations_text")} placeholder="What are you looking for in a partner?" className="h-24" />
        </div>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 9 ----
function Step9Preferences({ defaultValues, refData, onNext, onBack }: any) {
  const { register, handleSubmit, setValue, watch } = useForm({
    resolver: zodResolver(step9PreferencesSchema),
    defaultValues: {
      age_min: defaultValues?.age_min || 21,
      age_max: defaultValues?.age_max || 35,
      height_min_cm: defaultValues?.height_min_cm || 150,
      height_max_cm: defaultValues?.height_max_cm || 195,
      religion_ids: defaultValues?.religion_ids || [],
      community_ids: defaultValues?.community_ids || [],
      mother_tongues: defaultValues?.mother_tongues || [],
      countries: defaultValues?.countries || [],
      ...defaultValues
    }
  })

  const selectedReligions: string[] = watch("religion_ids") || []
  const selectedCommunities: string[] = watch("community_ids") || []
  const selectedLanguages: string[] = watch("mother_tongues") || []
  const selectedCountries: string[] = watch("countries") || []

  const toggleArrayItem = (field: "religion_ids" | "community_ids" | "mother_tongues" | "countries", id: string) => {
    const list: string[] = watch(field) || []
    if (list.includes(id)) {
      setValue(field, list.filter(x => x !== id), { shouldDirty: true, shouldValidate: true })
    } else {
      setValue(field, [...list, id], { shouldDirty: true, shouldValidate: true })
    }
  }

  const setAny = (field: "religion_ids" | "community_ids" | "mother_tongues" | "countries") => {
    setValue(field, [], { shouldDirty: true, shouldValidate: true })
  }

  const religions = (refData?.religions && refData.religions.length > 0) ? refData.religions : [
    { id: "1dedd02c-e298-4156-a7c1-018f48d18197", name: "Hinduism" },
    { id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Christianity" },
    { id: "d474756e-0a69-4a19-9b2d-b8fe32413b49", name: "Islam" },
    { id: "39c8bb33-1c2d-4c0c-b8d7-2c752b5efd7e", name: "Buddhism" },
    { id: "7e24e5e4-1d12-4d27-a233-6b261d129c7c", name: "Jainism" },
    { id: "ceee2104-576d-4a45-aad3-ef5a34c587be", name: "Not Religious / Spiritual" },
    { id: "c2e97b8d-5c25-44b8-a75f-5d0a19636715", name: "Other" },
  ]

  const communities = (refData?.communities && refData.communities.length > 0) ? refData.communities : [
    { id: "4bd4b777-580b-4c8e-a1e0-51482f6ab0d1", name: "Vellalar" },
    { id: "bfe4967f-7f14-420c-b450-5270b565fe0e", name: "Karaiyar" },
    { id: "77bb0431-cafa-450a-bdc2-3970ed532b49", name: "Mukkuvar" },
    { id: "2e4db696-3960-45d8-a7b1-3b1bc24ddbca", name: "Chettiar" },
    { id: "cb560ee1-df30-436d-9ce3-dcb0c97c0e06", name: "Brahmin" },
    { id: "3143a5c9-27a3-49fb-b4a7-5bbfe4e8a767", name: "Viswakarma" },
    { id: "c161ddee-8911-4b76-9641-aff50e9c7934", name: "Nadar" },
    { id: "7c8869ce-67b9-43a2-b4f8-3f5452137697", name: "Pillai" },
    { id: "a64fd53c-c768-4a17-a10b-63a61843822f", name: "Other" },
  ]

  const countries = (refData?.countries && refData.countries.length > 0) ? refData.countries : [
    { id: "8ad05012-f66d-4ee0-a57a-46cfeb50cf3d", name: "Sri Lanka" },
    { id: "cb675406-a0ef-43d7-8eb9-6d147e24dcc6", name: "Canada" },
    { id: "a55fc5d0-58e3-4dd9-9330-825477e35722", name: "United Kingdom" },
    { id: "b944e5c7-bb32-4d9b-8e3f-98f98908315d", name: "Australia" },
    { id: "9449f0e1-d499-4994-86ae-72eb9987835d", name: "India" },
    { id: "e5fe34ee-5501-4cae-bdc0-a78aac297467", name: "United States" },
    { id: "3c1febc6-162b-4dc4-baa7-ce40f0594240", name: "France" },
    { id: "2ee4df1d-6171-4356-8f21-cb12422362bf", name: "Germany" },
    { id: "f194b642-1e11-4e79-b82c-23f945f3780b", name: "Switzerland" },
  ]

  const languages = [
    "Tamil", "English", "Sinhala", "Hindi", "French", "German", "Other"
  ]

  const chipBase = "px-3 py-1.5 text-xs font-medium rounded-full border transition-colors cursor-pointer select-none inline-flex items-center gap-1"
  const chipActive = "bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-sm"
  const chipInactive = "bg-white text-[var(--color-primary-text)] border-gray-300 hover:border-[var(--color-primary)] hover:bg-gray-50"

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Partner Preferences</h3>
          <p className="text-xs text-[var(--color-muted-text)] mt-0.5">Define your ideal match criteria. All fields are optional.</p>
        </div>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>

      {/* Age & Height */}
      <div className="space-y-3 p-4 bg-[var(--color-background)] rounded border border-[var(--color-border)]">
        <h4 className="text-sm font-semibold text-[var(--color-primary)]">Age & Height Criteria</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div><Label className="text-xs">Min Age</Label><Input type="number" {...register("age_min")} placeholder="e.g. 21" /></div>
          <div><Label className="text-xs">Max Age</Label><Input type="number" {...register("age_max")} placeholder="e.g. 35" /></div>
          <div><Label className="text-xs">Min Height (cm)</Label><Input type="number" {...register("height_min_cm")} placeholder="e.g. 150" /></div>
          <div><Label className="text-xs">Max Height (cm)</Label><Input type="number" {...register("height_max_cm")} placeholder="e.g. 195" /></div>
        </div>
      </div>

      {/* Caste / Community */}
      <div className="space-y-2 p-4 bg-[var(--color-background)] rounded border border-[var(--color-border)]">
        <div className="flex justify-between items-center">
          <Label className="text-sm font-semibold text-[var(--color-primary)]">Preferred Caste / Community</Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedCommunities.length === 0 ? "Any Caste / Open to all" : `${selectedCommunities.length} selected`}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("community_ids")}
            className={`${chipBase} ${selectedCommunities.length === 0 ? chipActive : chipInactive}`}
          >
            Any Caste / Open to all
          </button>
          {communities.map((c: any) => {
            const active = selectedCommunities.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleArrayItem("community_ids", c.id)}
                className={`${chipBase} ${active ? chipActive : chipInactive}`}
              >
                {active && <span>✓</span>}
                {c.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Religion */}
      <div className="space-y-2 p-4 bg-[var(--color-background)] rounded border border-[var(--color-border)]">
        <div className="flex justify-between items-center">
          <Label className="text-sm font-semibold text-[var(--color-primary)]">Preferred Religion</Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedReligions.length === 0 ? "Any Religion / Open to all" : `${selectedReligions.length} selected`}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("religion_ids")}
            className={`${chipBase} ${selectedReligions.length === 0 ? chipActive : chipInactive}`}
          >
            Any Religion
          </button>
          {religions.map((r: any) => {
            const active = selectedReligions.includes(r.id)
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggleArrayItem("religion_ids", r.id)}
                className={`${chipBase} ${active ? chipActive : chipInactive}`}
              >
                {active && <span>✓</span>}
                {r.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Language */}
      <div className="space-y-2 p-4 bg-[var(--color-background)] rounded border border-[var(--color-border)]">
        <div className="flex justify-between items-center">
          <Label className="text-sm font-semibold text-[var(--color-primary)]">Preferred Language / Mother Tongue</Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedLanguages.length === 0 ? "Any Language" : `${selectedLanguages.length} selected`}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("mother_tongues")}
            className={`${chipBase} ${selectedLanguages.length === 0 ? chipActive : chipInactive}`}
          >
            Any Language
          </button>
          {languages.map((l: string) => {
            const active = selectedLanguages.includes(l)
            return (
              <button
                key={l}
                type="button"
                onClick={() => toggleArrayItem("mother_tongues", l)}
                className={`${chipBase} ${active ? chipActive : chipInactive}`}
              >
                {active && <span>✓</span>}
                {l}
              </button>
            )
          })}
        </div>
      </div>

      {/* Country Living */}
      <div className="space-y-2 p-4 bg-[var(--color-background)] rounded border border-[var(--color-border)]">
        <div className="flex justify-between items-center">
          <Label className="text-sm font-semibold text-[var(--color-primary)]">Country Living / Preferred Countries</Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedCountries.length === 0 ? "Any Country" : `${selectedCountries.length} selected`}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("countries")}
            className={`${chipBase} ${selectedCountries.length === 0 ? chipActive : chipInactive}`}
          >
            Any Country
          </button>
          {countries.map((c: any) => {
            const active = selectedCountries.includes(c.name)
            return (
              <button
                key={c.id || c.name}
                type="button"
                onClick={() => toggleArrayItem("countries", c.name)}
                className={`${chipBase} ${active ? chipActive : chipInactive}`}
              >
                {active && <span>✓</span>}
                {c.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext({})}>Skip</Button>
          <Button type="submit">Continue</Button>
        </div>
      </div>
    </form>
  )
}

// ---- STEP 10 ----
function Step10Photos({ profileId, onNext, onBack }: any) {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleUploadAndNext = async () => {
    if (!file) {
      onNext() // Skip upload
      return
    }

    setIsUploading(true)
    setError(null)
    const formData = new FormData()
    formData.append("file", file)

    try {
      const res = await uploadProfilePhotoAction(profileId, formData)
      if (res.error) {
        setError(res.error)
      } else {
        onNext()
      }
    } catch {
      setError("Upload failed. Please try a smaller image (max 5MB).")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Upload Primary Photo</h3>
        <span className="text-xs text-[var(--color-muted-text)] bg-gray-100 px-2 py-1 rounded">Optional / Skippable</span>
      </div>

      {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>}

      <div className="p-8 border-2 border-dashed border-[var(--color-border)] rounded-md text-center text-[var(--color-muted-text)] bg-[var(--color-background)]">
        <Label htmlFor="photo-upload" className="cursor-pointer">
          <div className="flex flex-col items-center justify-center space-y-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
            <span className="font-medium text-[var(--color-primary)]">
              {file ? file.name : "Click to select a photo"}
            </span>
          </div>
          <input
            id="photo-upload"
            type="file"
            accept="image/jpeg, image/png, image/webp"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </Label>
        <p className="text-xs mt-2">Max size: 5MB. Format: JPG, PNG, WEBP.</p>
      </div>
      <div className="flex justify-between items-center pt-4">
        <Button type="button" variant="outline" onClick={onBack} disabled={isUploading}>Back</Button>
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={() => onNext()} disabled={isUploading}>Skip</Button>
          <Button type="button" onClick={handleUploadAndNext} disabled={isUploading}>
            {isUploading ? "Uploading..." : (file ? "Upload & Continue" : "Continue")}
          </Button>
        </div>
      </div>
    </div>
  )
}

// ---- STEP 11 ----
import { useRouter } from "next/navigation"

function Step11Review({ profileId, onBack, isSaving, setIsSaving }: any) {
  const router = useRouter()

  const handleFinalSubmit = async () => {
    setIsSaving(true)
    const res = await actions.submitProfile(profileId)
    setIsSaving(false)
    if (!res.error) {
      router.push("/member")
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-serif text-[var(--color-primary-text)]">Final Review</h3>
      <p className="text-[var(--color-muted-text)]">Please review your information. Once submitted, your profile will be reviewed by an administrator before it becomes visible in the directory.</p>

      <div className="p-4 bg-[var(--color-background)] rounded-sm border border-[var(--color-border)]">
        <p className="font-medium text-[var(--color-primary)]">Ready to submit?</p>
        <p className="text-sm mt-1">Make sure all details are accurate.</p>
      </div>

      <div className="flex justify-between pt-4">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSaving}>Back</Button>
        <Button type="button" onClick={handleFinalSubmit} disabled={isSaving}>
          {isSaving ? "Submitting..." : "Submit Profile for Review"}
        </Button>
      </div>
    </div>
  )
}
