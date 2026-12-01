"use client"

import { useState } from "react"
import { updatePrivateContact } from "@/actions/admin/members"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pencil } from "lucide-react"

export function PrivateContactForm({ 
  profileId, 
  initialEmail, 
  initialPhone, 
  hasAuthUser 
}: { 
  profileId: string, 
  initialEmail: string, 
  initialPhone: string, 
  hasAuthUser: boolean 
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [email, setEmail] = useState(initialEmail || "")
  const [phone, setPhone] = useState(initialPhone || "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    setLoading(true)
    setError(null)
    const res = await updatePrivateContact(profileId, email, phone)
    setLoading(false)
    if (res.error) {
      setError(res.error)
    } else {
      setIsEditing(false)
    }
  }

  if (!isEditing) {
    return (
      <div className="relative group">
        {!hasAuthUser && (
          <Button 
            variant="outline" 
            size="sm" 
            className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity h-8 px-2 gap-1 text-xs"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-3 h-3" /> Edit
          </Button>
        )}
        <div className="pt-3 first:pt-0 grid grid-cols-3 gap-4">
          <dt className="text-sm font-medium text-[var(--color-muted-text)]">Phone</dt>
          <dd className="text-sm text-[var(--color-primary-text)] col-span-2">{initialPhone || "Not provided"}</dd>
        </div>
        <div className="pt-3 grid grid-cols-3 gap-4">
          <dt className="text-sm font-medium text-[var(--color-muted-text)]">Email</dt>
          <dd className="text-sm text-[var(--color-primary-text)] col-span-2">{initialEmail || "Not provided"}</dd>
        </div>
        {hasAuthUser && (
          <div className="mt-4 p-3 bg-blue-50/50 text-blue-700 text-xs rounded border border-blue-100/50 leading-relaxed">
            This member registered directly. Their contact details are securely managed via their authentication account and cannot be manually edited here.
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4 bg-gray-50 border border-gray-200 rounded-md -mx-2 -mt-2">
      {error && <div className="text-xs text-red-600 bg-red-50 p-2 rounded border border-red-100">{error}</div>}
      <div className="grid grid-cols-3 gap-4 items-center">
        <Label className="text-sm font-medium text-[var(--color-muted-text)]">Phone</Label>
        <div className="col-span-2">
          <Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. +1 555-0100" className="h-9 text-sm" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 items-center">
        <Label className="text-sm font-medium text-[var(--color-muted-text)]">Email</Label>
        <div className="col-span-2">
          <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" className="h-9 text-sm" />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-gray-200 mt-4">
        <Button variant="ghost" size="sm" onClick={() => {
          setIsEditing(false);
          setEmail(initialEmail || "");
          setPhone(initialPhone || "");
        }} disabled={loading}>Cancel</Button>
        <Button size="sm" onClick={handleSave} disabled={loading}>{loading ? "Saving..." : "Save Details"}</Button>
      </div>
    </div>
  )
}
