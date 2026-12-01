"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Eye, EyeOff, Check, KeyRound } from "lucide-react"
import { changePasswordSchema } from "@/schemas/auth"
import { changePasswordAction } from "@/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

type Values = z.infer<typeof changePasswordSchema>

const FIELDS: { name: keyof Values; label: string; autoComplete: string }[] = [
  { name: "current_password", label: "Current password", autoComplete: "current-password" },
  { name: "new_password", label: "New password", autoComplete: "new-password" },
  { name: "confirm_password", label: "Confirm new password", autoComplete: "new-password" },
]

export function ChangePasswordForm() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [show, setShow] = useState(false)

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (values: Values) => {
    setError(null)
    setSuccess(false)
    const res = await changePasswordAction(values)
    if (res.error) {
      setError(res.error)
    } else {
      setSuccess(true)
      reset()
    }
  }

  return (
    <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md">
      <div className="px-6 py-4 border-b border-[var(--color-border)] flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center shrink-0">
          <KeyRound className="w-4 h-4 text-[var(--color-primary)]" />
        </div>
        <div>
          <h2 className="font-semibold text-[var(--color-primary-text)]">Change password</h2>
          <p className="text-xs text-[var(--color-muted-text)] mt-0.5">Use at least 8 characters. You&rsquo;ll stay signed in on this device.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4 max-w-md" noValidate>
        {error && (
          <div role="alert" className="p-3 text-sm text-[var(--color-primary)] bg-red-50 border border-red-200 rounded-md">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="p-3 text-sm text-green-800 bg-green-50 border border-green-200 rounded-md flex items-center gap-2">
            <Check className="w-4 h-4" /> Your password has been changed.
          </div>
        )}

        {FIELDS.map((f) => (
          <div key={f.name} className="space-y-1.5">
            <Label htmlFor={f.name}>{f.label}</Label>
            <div className="relative">
              <Input
                id={f.name}
                type={show ? "text" : "password"}
                autoComplete={f.autoComplete}
                className="pr-10"
                aria-invalid={Boolean(errors[f.name])}
                {...register(f.name, { onChange: () => setSuccess(false) })}
              />
              {f.name === "current_password" && (
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted-text)] hover:text-[var(--color-primary)]"
                  aria-label={show ? "Hide passwords" : "Show passwords"}
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
            </div>
            {errors[f.name] && <p className="text-xs text-red-600">{errors[f.name]?.message}</p>}
          </div>
        ))}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Updating..." : "Update password"}
        </Button>
      </form>
    </section>
  )
}
