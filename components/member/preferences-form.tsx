"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { step9PreferencesSchema } from "@/schemas/onboarding"
import { updatePartnerPreferences } from "@/actions/member/preferences"
import { adminUpdatePartnerPreferences } from "@/actions/admin/preferences"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface PreferencesFormProps {
  profileId: string
  /** "admin" saves on the member's behalf (requires admin permission) */
  mode?: "member" | "admin"
  initialData: any
  referenceData: {
    religions: any[]
    communities: any[]
    countries: any[]
  }
}

export function PreferencesForm({ profileId, mode = "member", initialData, referenceData }: PreferencesFormProps) {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const { register, handleSubmit, setValue, watch } = useForm({
    resolver: zodResolver(step9PreferencesSchema),
    defaultValues: {
      age_min: initialData?.age_min || 21,
      age_max: initialData?.age_max || 35,
      height_min_cm: initialData?.height_min_cm || 150,
      height_max_cm: initialData?.height_max_cm || 195,
      religion_ids: initialData?.religion_ids || [],
      community_ids: initialData?.community_ids || [],
      mother_tongues: initialData?.mother_tongues || [],
      countries: initialData?.countries || [],
    }
  })

  const selectedReligions: string[] = watch("religion_ids") || []
  const selectedCommunities: string[] = watch("community_ids") || []
  const selectedLanguages: string[] = watch("mother_tongues") || []
  const selectedCountries: string[] = watch("countries") || []

  const toggleArrayItem = (field: "religion_ids" | "community_ids" | "mother_tongues" | "countries", id: string) => {
    const list: string[] = watch(field) || []
    if (list.includes(id)) {
      setValue(field, list.filter(x => x !== id), { shouldDirty: true })
    } else {
      setValue(field, [...list, id], { shouldDirty: true })
    }
  }

  const setAny = (field: "religion_ids" | "community_ids" | "mother_tongues" | "countries") => {
    setValue(field, [], { shouldDirty: true })
  }

  const religions = (referenceData?.religions && referenceData.religions.length > 0) ? referenceData.religions : [
    { id: "1dedd02c-e298-4156-a7c1-018f48d18197", name: "Hinduism" },
    { id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Christianity" },
    { id: "d474756e-0a69-4a19-9b2d-b8fe32413b49", name: "Islam" },
    { id: "39c8bb33-1c2d-4c0c-b8d7-2c752b5efd7e", name: "Buddhism" },
    { id: "7e24e5e4-1d12-4d27-a233-6b261d129c7c", name: "Jainism" },
    { id: "ceee2104-576d-4a45-aad3-ef5a34c587be", name: "Not Religious / Spiritual" },
    { id: "c2e97b8d-5c25-44b8-a75f-5d0a19636715", name: "Other" },
  ]

  const communities = (referenceData?.communities && referenceData.communities.length > 0) ? referenceData.communities : [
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

  const countries = (referenceData?.countries && referenceData.countries.length > 0) ? referenceData.countries : [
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

  const onSubmit = async (data: any) => {
    setIsSaving(true)
    setStatusMessage(null)
    const save = mode === "admin" ? adminUpdatePartnerPreferences : updatePartnerPreferences
    const res = await save(profileId, data)
    setIsSaving(false)
    if (res?.error) {
      setStatusMessage({ type: "error", text: res.error })
    } else {
      setStatusMessage({ type: "success", text: "Partner preferences saved successfully!" })
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {statusMessage && (
        <div className={`p-4 rounded-md text-sm ${statusMessage.type === "success" ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
          <T>{statusMessage.text}</T>
        </div>
      )}

      {/* Age & Height */}
      <div className="p-5 bg-[var(--color-surface)] rounded-md border border-[var(--color-border)] shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-[var(--color-primary)]"><T>{"Age & Height Range"}</T></h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <Label className="text-xs"><T>{"Min Age"}</T></Label>
            <Input type="number" {...register("age_min")} placeholder={t("e.g. 21")} />
          </div>
          <div>
            <Label className="text-xs"><T>{"Max Age"}</T></Label>
            <Input type="number" {...register("age_max")} placeholder={t("e.g. 35")} />
          </div>
          <div>
            <Label className="text-xs"><T>{"Min Height (cm)"}</T></Label>
            <Input type="number" {...register("height_min_cm")} placeholder={t("e.g. 150")} />
          </div>
          <div>
            <Label className="text-xs"><T>{"Max Height (cm)"}</T></Label>
            <Input type="number" {...register("height_max_cm")} placeholder={t("e.g. 195")} />
          </div>
        </div>
      </div>

      {/* Caste / Community */}
      <div className="p-5 bg-[var(--color-surface)] rounded-md border border-[var(--color-border)] shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <Label className="text-base font-semibold text-[var(--color-primary)]"><T>{"Preferred Caste / Community"}</T></Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedCommunities.length === 0 ? t("Any Caste / Open to all") : t("{count} selected", { count: selectedCommunities.length })}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("community_ids")}
            className={`${chipBase} ${selectedCommunities.length === 0 ? chipActive : chipInactive}`}
          ><T>{"Any Caste / Open to all"}</T></button>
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
                <T>{c.name}</T>
              </button>
            )
          })}
        </div>
      </div>

      {/* Religion */}
      <div className="p-5 bg-[var(--color-surface)] rounded-md border border-[var(--color-border)] shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <Label className="text-base font-semibold text-[var(--color-primary)]"><T>{"Preferred Religion"}</T></Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedReligions.length === 0 ? t("Any Religion / Open to all") : t("{count} selected", { count: selectedReligions.length })}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("religion_ids")}
            className={`${chipBase} ${selectedReligions.length === 0 ? chipActive : chipInactive}`}
          ><T>{"Any Religion"}</T></button>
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
                <T>{r.name}</T>
              </button>
            )
          })}
        </div>
      </div>

      {/* Language */}
      <div className="p-5 bg-[var(--color-surface)] rounded-md border border-[var(--color-border)] shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <Label className="text-base font-semibold text-[var(--color-primary)]"><T>{"Preferred Language / Mother Tongue"}</T></Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedLanguages.length === 0 ? t("Any Language") : t("{count} selected", { count: selectedLanguages.length })}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("mother_tongues")}
            className={`${chipBase} ${selectedLanguages.length === 0 ? chipActive : chipInactive}`}
          ><T>{"Any Language"}</T></button>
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
                <T>{l}</T>
              </button>
            )
          })}
        </div>
      </div>

      {/* Country Living */}
      <div className="p-5 bg-[var(--color-surface)] rounded-md border border-[var(--color-border)] shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <Label className="text-base font-semibold text-[var(--color-primary)]"><T>{"Country Living / Preferred Countries"}</T></Label>
          <span className="text-xs text-[var(--color-muted-text)]">
            {selectedCountries.length === 0 ? t("Any Country") : t("{count} selected", { count: selectedCountries.length })}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAny("countries")}
            className={`${chipBase} ${selectedCountries.length === 0 ? chipActive : chipInactive}`}
          ><T>{"Any Country"}</T></button>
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
                <T>{c.name}</T>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={isSaving} className="px-8">
          {isSaving ? t("Saving...") : t("Save Preferences")}
        </Button>
      </div>
    </form>
  )
}
