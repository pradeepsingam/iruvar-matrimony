"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { loginSchema } from "@/schemas/auth"
import { loginAction } from "@/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Link from "next/link"

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true)
    setError(null)
    
    const formData = new FormData()
    formData.append("email", data.email)
    formData.append("password", data.password)
    
    const result = await loginAction(formData)
    
    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else {
      // successful login redirect is handled by middleware on hard nav,
      // but we force a hard reload here to update the router context.
      window.location.href = result.isAdmin ? "/admin/dashboard" : "/onboarding"
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]"><T>{"Welcome back"}</T></h2>
        <p className="mt-2 text-sm text-[var(--color-muted-text)]"><T>{"Sign in to your Iruvar account"}</T></p>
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
          <div className="flex items-center justify-between">
            <Label htmlFor="password"><T>{"Password"}</T></Label>
            <Link href="/forgot-password" className="text-xs font-medium text-[var(--color-primary)] hover:underline"><T>{"Forgot password?"}</T></Link>
          </div>
          <Input 
            id="password" 
            type="password" 
            autoComplete="current-password"
            {...register("password")} 
          />
          {errors.password && (
            <p className="text-xs text-[var(--color-primary)]">{t(errors.password.message)}</p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? t("Signing in...") : t("Sign in")}
      </Button>

      <div className="text-center text-sm">
        <span className="text-[var(--color-muted-text)]"><T>{"Don't have an account? "}</T></span>
        <Link href="/register" className="font-medium text-[var(--color-primary)] hover:underline"><T>{"Register here"}</T></Link>
      </div>
    </form>
  )
}
