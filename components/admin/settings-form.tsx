"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Phone, UserPlus, Image as ImageIcon, Megaphone, Check } from "lucide-react"
import { updateSiteSettingsAction } from "@/actions/admin/settings"
import type { SiteSettings } from "@/lib/settings"

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const router = useRouter()
  const [values, setValues] = useState<SiteSettings>(initial)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [pending, startTransition] = useTransition()

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setSaved(false)
    setValues((v) => ({ ...v, [key]: value }))
  }

  const dirty = (Object.keys(values) as (keyof SiteSettings)[]).some((k) => values[k] !== initial[k])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await updateSiteSettingsAction(values)
      if (res.error) {
        setError(res.error)
      } else {
        setSaved(true)
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section icon={Phone} title="Contact details" description="Shown on the Contact Us page.">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Support email" id="support_email">
            <Input id="support_email" type="email" required value={values.support_email} onChange={(e) => set("support_email", e.target.value)} />
          </Field>
          <Field label="Phone" id="support_phone">
            <Input id="support_phone" value={values.support_phone} onChange={(e) => set("support_phone", e.target.value)} />
          </Field>
          <Field label="WhatsApp (optional)" id="whatsapp_number">
            <Input id="whatsapp_number" placeholder="+94 77 123 4567" value={values.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} />
          </Field>
          <Field label="Office hours" id="office_hours">
            <Input id="office_hours" value={values.office_hours} onChange={(e) => set("office_hours", e.target.value)} />
          </Field>
        </div>
        <Field label="Office address (optional)" id="office_address">
          <Textarea id="office_address" rows={2} value={values.office_address} onChange={(e) => set("office_address", e.target.value)} />
        </Field>
      </Section>

      <Section icon={UserPlus} title="Registration" description="Control whether new members can sign up.">
        <Toggle
          id="registrations_open"
          label="Allow new registrations"
          checked={values.registrations_open}
          onChange={(v) => set("registrations_open", v)}
        />
        {!values.registrations_open && (
          <Field label="Message shown on the Register page" id="registrations_closed_message">
            <Textarea
              id="registrations_closed_message"
              rows={2}
              value={values.registrations_closed_message}
              onChange={(e) => set("registrations_closed_message", e.target.value)}
            />
          </Field>
        )}
      </Section>

      <Section icon={ImageIcon} title="Member photos" description="Limits for photos members upload to their profile.">
        <Field label="Maximum photos per member" id="max_photos_per_member">
          <Input
            id="max_photos_per_member"
            type="number"
            min={1}
            max={20}
            className="w-32"
            value={values.max_photos_per_member}
            onChange={(e) => set("max_photos_per_member", Number(e.target.value))}
          />
        </Field>
      </Section>

      <Section icon={Megaphone} title="Announcement banner" description="A short message shown at the top of public pages.">
        <Toggle
          id="announcement_enabled"
          label="Show announcement banner"
          checked={values.announcement_enabled}
          onChange={(v) => set("announcement_enabled", v)}
        />
        <Field label="Announcement text" id="announcement_text">
          <Input
            id="announcement_text"
            maxLength={200}
            placeholder="e.g. Our office is closed for Thai Pongal on 14 January."
            value={values.announcement_text}
            onChange={(e) => set("announcement_text", e.target.value)}
          />
        </Field>
      </Section>

      <div className="sticky bottom-0 -mx-6 md:-mx-8 px-6 md:px-8 py-4 bg-[var(--color-background)]/95 backdrop-blur border-t border-[var(--color-border)] flex items-center justify-end gap-4">
        {error && <p className="text-sm text-red-600 mr-auto">{error}</p>}
        {saved && !dirty && (
          <span className="text-sm text-green-700 flex items-center gap-1">
            <Check className="w-4 h-4" /> Saved
          </span>
        )}
        <Button type="button" variant="outline" disabled={!dirty || pending} onClick={() => setValues(initial)}>
          Reset
        </Button>
        <Button type="submit" disabled={!dirty || pending}>
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  )
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md">
      <div className="px-6 py-4 border-b border-[var(--color-border)] flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-[var(--color-primary)]" />
        </div>
        <div>
          <h2 className="font-semibold text-[var(--color-primary-text)]">{title}</h2>
          <p className="text-xs text-[var(--color-muted-text)] mt-0.5">{description}</p>
        </div>
      </div>
      <div className="p-6 space-y-4">{children}</div>
    </section>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label htmlFor={id} className="flex items-center justify-between gap-4 cursor-pointer">
      <span className="text-sm font-medium text-[var(--color-primary-text)]">{label}</span>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[var(--color-primary)]" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : ""
          }`}
        />
      </button>
    </label>
  )
}
