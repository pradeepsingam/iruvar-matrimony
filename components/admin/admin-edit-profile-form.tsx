"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import { useRouter } from "next/navigation"
import { adminSaveProfile } from "@/actions/admin/edit-profile"
import { memberSaveProfile } from "@/actions/member/profile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Save, CheckCircle, AlertCircle } from "lucide-react"

interface AdminEditProfileFormProps {
  profileId: string
  /** "member": a member editing their own profile (gender and date of birth are locked) */
  mode?: "admin" | "member"
  initialData: any
  refData: {
    religions: any[]
    communities: any[]
    denominations: any[]
    countries: any[]
    marital_statuses: any[]
    mother_tongues: any[]
  }
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="col-span-full border-b border-[var(--color-border)] pb-2 mb-1 mt-6 first:mt-0">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--color-primary)]">
        {typeof children === "string" ? <T>{children}</T> : children}
      </h3>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wide">
        <T>{label}</T>
      </Label>
      {children}
    </div>
  )
}

export function AdminEditProfileForm({ profileId, mode = "admin", initialData, refData }: AdminEditProfileFormProps) {
  const { t } = useTranslation();
  const isMember = mode === "member"
  const router = useRouter()
  const [form, setForm] = useState<Record<string, any>>(initialData)
  const [isSaving, setIsSaving] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")

  const set = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }))
  const val = (key: string) => form[key] ?? ""

  const handleSave = async () => {
    setIsSaving(true)
    setStatus("idle")
    const res = await (isMember ? memberSaveProfile : adminSaveProfile)(profileId, form)
    setIsSaving(false)
    if (res.error) {
      setStatus("error")
      setErrorMsg(res.error)
    } else {
      setStatus("success")
      setTimeout(() => setStatus("idle"), 3000)
    }
  }

  const religions = refData.religions?.length ? refData.religions : [
    { id: "1dedd02c-e298-4156-a7c1-018f48d18197", name: "Hinduism" },
    { id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Christianity" },
    { id: "d474756e-0a69-4a19-9b2d-b8fe32413b49", name: "Islam" },
    { id: "39c8bb33-1c2d-4c0c-b8d7-2c752b5efd7e", name: "Buddhism" },
    { id: "ceee2104-576d-4a45-aad3-ef5a34c587be", name: "Not Religious / Spiritual" },
    { id: "c2e97b8d-5c25-44b8-a75f-5d0a19636715", name: "Other" },
  ]
  const communities = refData.communities?.length ? refData.communities : [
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
  const denominations = refData.denominations?.length ? refData.denominations : [
    { id: "1be9223b-6e82-431a-9d3c-9b12336d0fdb", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Roman Catholic" },
    { id: "186f5fca-9bb9-4af0-bd1b-6139497e6131", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Protestant" },
    { id: "a55a8a57-a607-4744-a32f-351adb507948", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Pentecostal" },
    { id: "acfdcbef-2089-4faa-b3f2-bf75dc9fc58f", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Church of South India (CSI)" },
    { id: "682f7a38-f482-453b-9bd4-3afdb0ddb801", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Seventh-day Adventist" },
    { id: "0b8c0046-1270-4db1-9d5d-3660f3e28378", religion_id: "d47a41fe-8820-4b86-9bc9-7acf9f3eeb20", name: "Other Christian" },
  ]
  const countries = refData.countries?.length ? refData.countries : [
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
  const maritalStatuses = refData.marital_statuses?.length ? refData.marital_statuses : [
    { id: "1", name: "Never Married" },
    { id: "2", name: "Divorced" },
    { id: "3", name: "Widowed" },
    { id: "4", name: "Separated" },
  ]
  const motherTongues = refData.mother_tongues?.length ? refData.mother_tongues : [
    { id: "1", name: "Tamil" },
    { id: "2", name: "English" },
    { id: "3", name: "Sinhala" },
    { id: "4", name: "Hindi" },
  ]

  const filteredDenominations = denominations.filter(
    (d: any) => !val("religion_id") || !d.religion_id || d.religion_id === val("religion_id")
  )

  return (
    <div className="space-y-6">
      {/* Sticky Save Bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md px-5 py-3 shadow-sm">
        <div>
          {status === "success" && (
            <span className="flex items-center gap-2 text-sm text-emerald-700 font-medium">
              <CheckCircle className="w-4 h-4" /><T>{" Profile saved successfully!"}</T></span>
          )}
          {status === "error" && (
            <span className="flex items-center gap-2 text-sm text-red-700 font-medium">
              <AlertCircle className="w-4 h-4" /> <T>{errorMsg}</T>
            </span>
          )}
          {status === "idle" && (
            <span className="text-sm text-[var(--color-muted-text)]"><T>{"Edit any field below and click Save."}</T></span>
          )}
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          <Save className="w-4 h-4" />
          {isSaving ? t("Saving...") : t("Save All Changes")}
        </Button>
      </div>

      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">

          {/* ── PERSONAL DETAILS ── */}
          <SectionTitle><T>{"Personal Details"}</T></SectionTitle>

          <Field label="First Name">
            <Input value={val("first_name")} onChange={e => set("first_name", e.target.value)} placeholder={t("First name")} />
          </Field>
          <Field label="Last Name">
            <Input value={val("last_name")} onChange={e => set("last_name", e.target.value)} placeholder={t("Last name")} />
          </Field>
          <Field label="Profile Created For">
            <Select value={val("profile_created_for")} onChange={e => set("profile_created_for", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"Self"}</T></option>
              <option><T>{"Son"}</T></option>
              <option><T>{"Daughter"}</T></option>
              <option><T>{"Brother"}</T></option>
              <option><T>{"Sister"}</T></option>
              <option><T>{"Relative"}</T></option>
            </Select>
          </Field>
          <Field label={isMember ? "Gender (contact support to change)" : "Gender"}>
            <Select value={val("gender")} onChange={e => set("gender", e.target.value)} disabled={isMember}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"Male"}</T></option>
              <option><T>{"Female"}</T></option>
            </Select>
          </Field>
          <Field label={isMember ? "Date of Birth (contact support to change)" : "Date of Birth"}>
            <Input type="date" value={val("date_of_birth")} onChange={e => set("date_of_birth", e.target.value)} disabled={isMember} />
          </Field>
          <Field label="Marital Status">
            <Select value={val("marital_status")} onChange={e => set("marital_status", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {maritalStatuses.map((s: any) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="Height (cm)">
            <Input type="number" value={val("height_cm")} onChange={e => set("height_cm", e.target.value)} placeholder={t("e.g. 165")} />
          </Field>
          <Field label="Mother Tongue">
            <Select value={val("mother_tongue")} onChange={e => set("mother_tongue", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {motherTongues.map((m: any) => (
                <option key={m.id} value={m.name}><T>{m.name}</T></option>
              ))}
            </Select>
          </Field>

          {/* ── RELIGION & COMMUNITY ── */}
          <SectionTitle><T>{"Religion & Community"}</T></SectionTitle>

          <Field label="Religion">
            <Select value={val("religion_id")} onChange={e => set("religion_id", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {religions.map((r: any) => (
                <option key={r.id} value={r.id}><T>{r.name}</T></option>
              ))}
            </Select>
          </Field>
          <Field label="Denomination">
            <Select value={val("denomination_id")} onChange={e => set("denomination_id", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {filteredDenominations.map((d: any) => (
                <option key={d.id} value={d.id}><T>{d.name}</T></option>
              ))}
            </Select>
          </Field>
          <Field label="Community / Caste">
            <Select value={val("community_id")} onChange={e => set("community_id", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {communities.map((c: any) => (
                <option key={c.id} value={c.id}><T>{c.name}</T></option>
              ))}
            </Select>
          </Field>
          <Field label="Sub Community">
            <Input value={val("sub_community")} onChange={e => set("sub_community", e.target.value)} placeholder={t("e.g. Sub-caste / Clan")} />
          </Field>

          {/* ── LOCATION ── */}
          <SectionTitle><T>{"Location"}</T></SectionTitle>

          <Field label="Current Country">
            <Select value={val("current_country")} onChange={e => set("current_country", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {countries.map((c: any) => (
                <option key={c.id} value={c.name}><T>{c.name}</T></option>
              ))}
            </Select>
          </Field>
          <Field label="District / State">
            <Input value={val("current_district")} onChange={e => set("current_district", e.target.value)} placeholder={t("e.g. Northern Province")} />
          </Field>
          <Field label="City">
            <Input value={val("current_city")} onChange={e => set("current_city", e.target.value)} placeholder={t("e.g. Jaffna")} />
          </Field>
          <Field label="Hometown">
            <Input value={val("hometown")} onChange={e => set("hometown", e.target.value)} placeholder={t("e.g. Jaffna")} />
          </Field>
          <Field label="Family Origin">
            <Input value={val("family_origin")} onChange={e => set("family_origin", e.target.value)} placeholder={t("e.g. Jaffna, Colombo")} />
          </Field>

          {/* ── EDUCATION & CAREER ── */}
          <SectionTitle><T>{"Education & Career"}</T></SectionTitle>

          <Field label="Highest Qualification">
            <Select value={val("qualification_level")} onChange={e => set("qualification_level", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"High School"}</T></option>
              <option><T>{"Diploma"}</T></option>
              <option><T>{"Bachelors"}</T></option>
              <option><T>{"Masters"}</T></option>
              <option><T>{"Doctorate"}</T></option>
            </Select>
          </Field>
          <Field label="Degree / Field">
            <Input value={val("degree")} onChange={e => set("degree", e.target.value)} placeholder={t("e.g. B.Sc Computer Science")} />
          </Field>
          <Field label="Institution">
            <Input value={val("institution")} onChange={e => set("institution", e.target.value)} placeholder={t("e.g. University of Moratuwa")} />
          </Field>
          <Field label="Employment Status">
            <Select value={val("employment_status")} onChange={e => set("employment_status", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option value="Employed"><T>{"Employed – Private Sector"}</T></option>
              <option value="Government"><T>{"Employed – Government"}</T></option>
              <option value="Business"><T>{"Business / Self-Employed"}</T></option>
              <option value="Not Working"><T>{"Not Working"}</T></option>
              <option value="Student"><T>{"Student"}</T></option>
            </Select>
          </Field>
          <Field label="Occupation">
            <Input value={val("occupation")} onChange={e => set("occupation", e.target.value)} placeholder={t("e.g. Software Engineer")} />
          </Field>

          {/* ── FAMILY ── */}
          <SectionTitle><T>{"Family"}</T></SectionTitle>

          <Field label="Father's Status">
            <Select value={val("father_status")} onChange={e => set("father_status", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"Employed"}</T></option>
              <option><T>{"Retired"}</T></option>
              <option><T>{"Business"}</T></option>
              <option><T>{"Passed Away"}</T></option>
            </Select>
          </Field>
          <Field label="Father's Occupation">
            <Input value={val("father_occupation")} onChange={e => set("father_occupation", e.target.value)} />
          </Field>
          <Field label="Mother's Status">
            <Select value={val("mother_status")} onChange={e => set("mother_status", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"Housewife"}</T></option>
              <option><T>{"Employed"}</T></option>
              <option><T>{"Retired"}</T></option>
              <option><T>{"Passed Away"}</T></option>
            </Select>
          </Field>
          <Field label="Mother's Occupation">
            <Input value={val("mother_occupation")} onChange={e => set("mother_occupation", e.target.value)} />
          </Field>
          <Field label="Number of Siblings">
            <Input type="number" value={val("siblings_count")} onChange={e => set("siblings_count", e.target.value)} placeholder="0" />
          </Field>
          <Field label="Family Values">
            <Select value={val("family_values")} onChange={e => set("family_values", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"Orthodox"}</T></option>
              <option><T>{"Traditional"}</T></option>
              <option><T>{"Moderate"}</T></option>
              <option><T>{"Liberal"}</T></option>
            </Select>
          </Field>
          <div className="col-span-full">
            <Field label="About Family">
              <Textarea value={val("family_description")} onChange={(e: any) => set("family_description", e.target.value)} placeholder={t("Brief family background (optional)...")} />
            </Field>
          </div>

          {/* ── LIFESTYLE ── */}
          <SectionTitle><T>{"Lifestyle"}</T></SectionTitle>

          <Field label="Diet">
            <Select value={val("diet")} onChange={e => set("diet", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"Vegetarian"}</T></option>
              <option><T>{"Non-Vegetarian"}</T></option>
              <option><T>{"Eggetarian"}</T></option>
              <option><T>{"Vegan"}</T></option>
            </Select>
          </Field>
          <Field label="Smoking">
            <Select value={val("smoking")} onChange={e => set("smoking", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"No"}</T></option>
              <option><T>{"Occasionally"}</T></option>
              <option><T>{"Yes"}</T></option>
            </Select>
          </Field>
          <Field label="Drinking">
            <Select value={val("drinking")} onChange={e => set("drinking", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"No"}</T></option>
              <option><T>{"Socially"}</T></option>
              <option><T>{"Yes"}</T></option>
            </Select>
          </Field>

          {/* ── HOROSCOPE ── */}
          <SectionTitle><T>{"Horoscope"}</T></SectionTitle>

          <Field label="Time of Birth">
            <Input type="time" value={val("birth_time")} onChange={e => set("birth_time", e.target.value)} />
          </Field>
          <Field label="Place of Birth">
            <Input value={val("birth_place")} onChange={e => set("birth_place", e.target.value)} />
          </Field>
          <Field label="Rasi (Moon Sign)">
            <Select value={val("rasi")} onChange={e => set("rasi", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              {["Mesham","Rishabam","Mithunam","Kadagam","Simmam","Kanni","Thulaam","Viruchigam","Dhanusu","Magaram","Kumbam","Meenam"].map(r => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
          <Field label="Nakshatra (Star)">
            <Input value={val("nakshatra")} onChange={e => set("nakshatra", e.target.value)} placeholder={t("e.g. Rohini, Ashwini")} />
          </Field>
          <Field label="Dosham">
            <Select value={val("dosham")} onChange={e => set("dosham", e.target.value)}>
              <option value=""><T>{"Select..."}</T></option>
              <option><T>{"No Dosham"}</T></option>
              <option><T>{"Chevvai Dosham"}</T></option>
              <option><T>{"Sarpa Dosham"}</T></option>
            </Select>
          </Field>

          {/* ── ABOUT ── */}
          <SectionTitle><T>{"About"}</T></SectionTitle>

          <div className="col-span-full">
            <Field label="Bio / Profile Description">
              <Textarea
                value={val("bio")}
                onChange={(e: any) => set("bio", e.target.value)}
                placeholder={isMember ? t("Tell other members about your personality, interests and lifestyle...") : t("Describe the member's personality, interests, and lifestyle...")}
                className="h-28"
              />
            </Field>
          </div>
          <div className="col-span-full">
            <Field label="Expectations">
              <Textarea
                value={val("expectations_text")}
                onChange={(e: any) => set("expectations_text", e.target.value)}
                placeholder={isMember ? t("What are you looking for in a partner?") : t("What are they looking for in a partner?")}
                className="h-20"
              />
            </Field>
          </div>

        </div>
      </div>

      {/* Bottom Save Button */}
      <div className="flex justify-end pb-6">
        <Button onClick={handleSave} disabled={isSaving} size="lg" className="gap-2 px-8">
          <Save className="w-4 h-4" />
          {isSaving ? t("Saving...") : t("Save All Changes")}
        </Button>
      </div>
    </div>
  )
}
