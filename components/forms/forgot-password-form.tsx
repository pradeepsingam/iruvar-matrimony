"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { forgotPasswordSchema } from "@/schemas/auth"
import { forgotPasswordAction } from "@/actions/auth"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Link from "next/link"

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema)
  })

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    setIsLoading(true)
    setError(null)
    
    const formData = new FormData()
    formData.append("email", data.email)
    
    const result = await forgotPasswordAction(formData)
    
    if (result.error) {
      setError(result.error)
      setIsLoading(false)
    } else {
      setSuccess(true)
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Check your email</h2>
        <p className="text-sm text-[var(--color-muted-text)]">
          We have sent a password reset link to your email address.
        </p>
        <Link href="/login" className="inline-block mt-4 text-sm font-medium text-[var(--color-primary)] hover:underline">
          Return to sign in
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]">
          Forgot Password
        </h2>
        <p className="mt-2 text-sm text-[var(--color-muted-text)]">
          Enter your email to receive a reset link
        </p>
      </div>

      {error && (
        <div className="p-3 text-sm text-[var(--color-primary)] bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input 
            id="email" 
            type="email" 
            {...register("email")} 
          />
          {errors.email && (
            <p className="text-xs text-[var(--color-primary)]">{errors.email.message}</p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Sending..." : "Send Reset Link"}
      </Button>

      <div className="text-center text-sm">
        <Link href="/login" className="font-medium text-[var(--color-primary)] hover:underline">
          Return to sign in
        </Link>
      </div>
    </form>
  )
}
