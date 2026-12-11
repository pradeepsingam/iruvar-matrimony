"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { registerSchema } from "@/schemas/auth"
import { registerAction } from "@/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"

type RegisterFormValues = z.infer<typeof registerSchema>

export function RegisterForm() {
  const { t } = useTranslation();
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema)
  })

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true)
    setError(null)
    
    const formData = new FormData()
    formData.append("email", data.email)
    formData.append("password", data.password)
    
    const result = await registerAction(formData)
    
    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else {
      // Successfully registered, now redirect to email verification
      const url = new URL("/verify-email", window.location.origin)
      url.searchParams.set("email", data.email)
      router.push(url.toString())
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Create an account"}</T></h2>
        <p className="mt-2 text-sm text-[var(--color-muted-text)]"><T>{"Join Iruvar to find your match"}</T></p>
      </div>

      {error && (
        <div className="p-3 text-sm text-[var(--color-primary)] bg-red-50 border border-red-200 rounded-md">
          {t(error)}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email"><T>{"Email Address"}</T></Label>
          <Input 
            id="email" 
            type="email" 
            autoComplete="email"
            {...register("email")} 
          />
          {errors.email && (
            <p className="text-xs text-[var(--color-primary)]">{t(errors.email.message)}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password"><T>{"Password"}</T></Label>
          <Input 
            id="password" 
            type="password" 
            autoComplete="new-password"
            {...register("password")} 
          />
          {errors.password && (
            <p className="text-xs text-[var(--color-primary)]">{t(errors.password.message)}</p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? t("Creating account...") : t("Register")}
      </Button>

      <div className="text-center text-sm">
        <span className="text-[var(--color-muted-text)]"><T>{"Already have an account? "}</T></span>
        <Link href="/login" className="font-medium text-[var(--color-primary)] hover:underline"><T>{"Sign in"}</T></Link>
      </div>
    </form>
  )
}
