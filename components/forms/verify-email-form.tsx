"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { verifyEmailSchema } from "@/schemas/auth"
import { verifyEmailOtpAction, resendOtpAction } from "@/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { useSearchParams } from "next/navigation"

type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>

export function VerifyEmailForm() {
  const { t } = useTranslation();
  const searchParams = useSearchParams()
  const defaultEmail = searchParams.get('email') || ''

  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  // Cooldown for resend
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [cooldown])
  
  const { register, handleSubmit, formState: { errors } } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: defaultEmail
    }
  })

  const onSubmit = async (data: VerifyEmailFormValues) => {
    setIsLoading(true)
    setError(null)
    setSuccessMsg(null)
    
    const formData = new FormData()
    formData.append("email", data.email)
    formData.append("otp", data.otp)
    
    const result = await verifyEmailOtpAction(formData)
    
    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else {
      window.location.href = "/onboarding"
    }
  }

  const handleResend = async () => {
    if (!defaultEmail) {
      setError("Please ensure your email is correct before resending.")
      return
    }
    setCooldown(60) // 60s cooldown
    setSuccessMsg(null)
    setError(null)

    const result = await resendOtpAction(defaultEmail)
    if (result.error) {
      setError(result.error)
    } else {
      setSuccessMsg("A new verification code has been sent.")
    }
  }

  const maskedEmail = defaultEmail 
    ? defaultEmail.replace(/^(.)(.*)(.@.*)$/, (_, a, b, c) => a + b.replace(/./g, '*') + c)
    : t("your email")

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Verify your email"}</T></h2>
        <p className="mt-2 text-sm text-[var(--color-muted-text)]"><T>{"We've sent a verification code to "}</T><span className="font-semibold text-black">{maskedEmail}</span>
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3 text-sm text-[var(--color-primary)] bg-red-50 border border-red-200 rounded-md">
          {t(error)}
        </div>
      )}

      {successMsg && (
        <div role="status" className="p-3 text-sm text-green-800 bg-green-50 border border-green-200 rounded-md">
          {t(successMsg)}
        </div>
      )}

      <div className="space-y-4">
        {/* Hidden email input for the form data if we just want to submit it securely */}
        <input type="hidden" {...register("email")} />
        
        <div className="space-y-2">
          <Label htmlFor="otp"><T>{"Verification Code"}</T></Label>
          <Input 
            id="otp" 
            type="text" 
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            placeholder={t("Enter code")}
            className="text-center text-lg tracking-[0.3em] font-mono"
            {...register("otp")} 
          />
          {errors.otp && (
            <p className="text-xs text-[var(--color-primary)]">{t(errors.otp.message)}</p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? t("Verifying...") : t("Verify Code")}
      </Button>

      <div className="text-center">
        <Button 
          type="button" 
          variant="ghost" 
          size="sm"
          onClick={handleResend}
          disabled={cooldown > 0}
        >
          {cooldown > 0 ? t("Resend code in {seconds}s", { seconds: cooldown }) : t("Resend verification code")}
        </Button>
      </div>
    </form>
  )
}
