"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import { createAdminProfile } from "@/actions/admin/members"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export function NewMemberForm() {
  const router = useRouter()
  const { register, handleSubmit } = useForm()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (data: any) => {
    setLoading(true)
    setError(null)
    const res = await createAdminProfile(data)
    setLoading(false)
    
    if (res.error) {
      setError(res.error)
    } else if (res.profileId) {
      router.push(`/admin/members/${res.profileId}`)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/members" className="text-[var(--color-muted-text)] hover:text-[var(--color-primary)]">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">Create Member Profile</h1>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">Directly provision a verified member account.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md p-6 space-y-4">
        {error && <div className="p-3 bg-red-50 text-red-700 text-sm border border-red-200 rounded-sm">{error}</div>}
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>First Name</Label>
            <Input {...register("first_name", { required: true })} />
          </div>
          <div>
            <Label>Last Name</Label>
            <Input {...register("last_name", { required: true })} />
          </div>
          <div>
            <Label>Gender</Label>
            <Select {...register("gender", { required: true })}>
              <option value="">Select...</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Select>
          </div>
        </div>

        <div className="pt-4 flex justify-end gap-2">
          <Link href="/admin/members">
            <Button type="button" variant="outline" disabled={loading}>Cancel</Button>
          </Link>
          <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create & View Profile"}</Button>
        </div>
      </form>
    </div>
  )
}
