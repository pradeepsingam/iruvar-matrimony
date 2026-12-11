"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import Link from "next/link"
import { setNewPasswordSchema } from "@/schemas/auth"
import { resetPasswordAction } from "@/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

type Values = z.infer<typeof setNewPasswordSchema>

export function ResetPasswordForm({ email }: { email: string }) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(setNewPasswordSchema),
  })

  const onSubmit = async (values: Values) => {
    setError(null)
    const formData = new FormData()
    formData.append("password", values.password)
    const res = await resetPasswordAction(formData)
    if (res.error) setError(res.error)
    else setDone(true)
  }

  if (done) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Password updated"}</T></h2>
        <p className="text-sm text-[var(--color-muted-text)]"><T>{"Your new password is set and you’re signed in."}</T></p>
        <Link href="/member/dashboard">
          <Button className="w-full"><T>{"Continue"}</T></Button>
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="text-center">
        <h2 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Set a new password"}</T></h2>
        {email && <p className="mt-2 text-sm text-[var(--color-muted-text)]"><T>{"for "}</T>{email}</p>}
      </div>

      {error && (
        <div role="alert" className="p-3 text-sm text-[var(--color-primary)] bg-red-50 border border-red-200 rounded-md">
          {t(error)}
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="password"><T>{"New password"}</T></Label>
        <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
        {errors.password && <p className="text-xs text-red-600">{t(errors.password.message)}</p>}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm_password"><T>{"Confirm new password"}</T></Label>
        <Input id="confirm_password" type="password" autoComplete="new-password" {...register("confirm_password")} />
        {errors.confirm_password && <p className="text-xs text-red-600">{t(errors.confirm_password.message)}</p>}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? t("Saving...") : t("Save new password")}
      </Button>
    </form>
  )
}
