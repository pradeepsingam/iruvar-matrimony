"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Trash2, X, Loader2, ShieldAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { softDeleteProfile, hardDeleteProfile } from "@/actions/admin/members"
import { useRouter } from "next/navigation"

interface DeleteMemberDialogProps {
  profileId: string
  publicId?: string
  memberName?: string
  mode?: "soft" | "hard"
  isOpen: boolean
  onClose: () => void
  onSuccess?: () => void
}

export function DeleteMemberDialog({
  profileId,
  publicId,
  memberName,
  mode = "hard",
  isOpen,
  onClose,
  onSuccess,
}: DeleteMemberDialogProps) {
  const router = useRouter()
  const [activeMode, setActiveMode] = useState<"soft" | "hard">(mode)
  const [reason, setReason] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setActiveMode(mode)
    setReason("")
    setError(null)
  }, [mode, isOpen])

  if (!isOpen) return null

  const isHardDelete = activeMode === "hard"

  const handleDelete = async () => {
    setIsDeleting(true)
    setError(null)

    try {
      if (isHardDelete) {
        const res = await hardDeleteProfile(profileId, reason)
        if (res?.error) {
          setError(res.error)
          setIsDeleting(false)
          return
        }
      } else {
        const res = await softDeleteProfile(profileId, reason || "Soft-deleted by admin")
        if (res?.error) {
          setError(res.error)
          setIsDeleting(false)
          return
        }
      }

      onClose()
      if (onSuccess) {
        onSuccess()
      } else {
        // If on member details page, redirect back to members list after permanent deletion
        if (isHardDelete) {
          router.push("/admin/members")
        } else {
          router.refresh()
        }
      }
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred while deleting the profile.")
      setIsDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden p-6 space-y-5">
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`p-2.5 rounded-xl transition-colors ${
                isHardDelete ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800"
              }`}
            >
              {isHardDelete ? (
                <ShieldAlert className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-[var(--color-primary-text)]">
                {isHardDelete ? "Delete Member Completely" : "Soft Delete Member"}
              </h3>
              <p className="text-xs text-[var(--color-muted-text)] mt-0.5">
                {publicId ? `${publicId} • ` : ""}
                {memberName || "Member Profile"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Delete Mode Selector Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-100 rounded-xl text-xs font-medium">
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => setActiveMode("soft")}
            className={`py-2 px-3 rounded-lg transition-all text-center ${
              !isHardDelete
                ? "bg-white text-stone-900 shadow-xs font-bold"
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            Soft Delete (Deactivate)
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => setActiveMode("hard")}
            className={`py-2 px-3 rounded-lg transition-all text-center ${
              isHardDelete
                ? "bg-red-700 text-white shadow-xs font-bold"
                : "text-stone-500 hover:text-stone-800"
            }`}
          >
            Delete Completely (Permanent)
          </button>
        </div>

        {/* Warning Banner */}
        {isHardDelete ? (
          <div className="p-4 rounded-xl bg-red-50/90 border border-red-200 text-xs text-red-900 space-y-2">
            <p className="font-bold flex items-center gap-1.5 text-red-800">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Permanent and Irreversible Purge
            </p>
            <ul className="list-disc pl-5 space-y-1 text-red-800/90">
              <li>Profile data and all sub-tables are completely purged from database.</li>
              <li>Cloudflare R2 photos and document files are deleted immediately.</li>
              <li>Supabase login user account is deleted permanently.</li>
              <li>Removed from homepage showcases and public index.</li>
            </ul>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-200 text-xs text-amber-900 space-y-1.5">
            <p className="font-semibold text-amber-900">
              Reversible Account Deactivation
            </p>
            <p className="text-amber-800/90">
              Sets status to <span className="font-mono font-bold">deleted</span> and hides the profile from all searches. Records and photos are preserved and can be reactivated if needed.
            </p>
          </div>
        )}

        {/* Reason Input */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-1.5">
            Reason for deletion {isHardDelete ? "(Optional audit note)" : "(Audit log)"}
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isDeleting}
            placeholder={
              isHardDelete
                ? "e.g. Test profile cleanup, requested by user, duplicate record..."
                : "e.g. User requested deactivation, duplicate registration..."
            }
            className="w-full h-20 p-3 text-sm rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-[var(--color-primary-text)] placeholder:text-stone-400 resize-none"
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="p-3 bg-red-100 border border-red-200 text-red-800 text-xs rounded-xl">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-xl px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className={`rounded-xl px-5 gap-2 font-bold cursor-pointer transition-all ${
              isHardDelete
                ? "bg-red-700 hover:bg-red-800 text-white shadow-xs"
                : "bg-amber-600 hover:bg-amber-700 text-white shadow-xs"
            }`}
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>{isHardDelete ? "Delete Completely" : "Soft Delete Member"}</span>
              </>
            )}
          </Button>
        </div>

      </div>
    </div>
  )
}
