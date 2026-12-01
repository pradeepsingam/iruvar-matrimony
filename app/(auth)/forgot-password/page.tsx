import { ForgotPasswordForm } from "@/components/forms/forgot-password-form"

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams

  return (
    <>
      {error === "expired" && (
        <div role="alert" className="p-3 text-sm text-[var(--color-primary)] bg-red-50 border border-red-200 rounded-md">
          That reset link is invalid or has expired. Enter your email to get a new one.
        </div>
      )}
      <ForgotPasswordForm />
    </>
  )
}
