"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { approveProfile, rejectProfile, suspendProfile } from "@/actions/admin/members"
import { DeleteMemberDialog } from "@/components/admin/delete-member-dialog"
import { Trash2 } from "lucide-react"

export function ProfileActions({
  profileId,
  status,
  publicId,
  memberName,
}: {
  profileId: string
  status: string
  publicId?: string
  memberName?: string
}) {
  const [loading, setLoading] = useState(false)
  const [dialogState, setDialogState] = useState<{
    isOpen: boolean
    mode: "soft" | "hard"
  }>({
    isOpen: false,
    mode: "hard",
  })

  const handleApprove = async () => {
    const notes = prompt("Enter approval notes (optional):")
    if (notes === null) return
    setLoading(true)
    await approveProfile(profileId, notes)
    setLoading(false)
  }

  const handleReject = async () => {
    const reason = prompt("Enter rejection reason (required):")
    if (!reason) return
    setLoading(true)
    await rejectProfile(profileId, reason)
    setLoading(false)
  }

  const handleSuspend = async () => {
    const reason = prompt("Enter suspension reason (required):")
    if (!reason) return
    setLoading(true)
    await suspendProfile(profileId, reason)
    setLoading(false)
  }

  return (
    <>
      <div className="flex items-center gap-2 flex-wrap">
        {status !== "verified" && (
          <Button
            onClick={handleApprove}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Approve Profile
          </Button>
        )}
        {status === "admin_pending" && (
          <Button
            onClick={handleReject}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Reject
          </Button>
        )}
        {status === "verified" && (
          <Button
            onClick={handleSuspend}
            disabled={loading}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            Suspend Member
          </Button>
        )}
        {status === "suspended" && (
          <Button
            onClick={handleApprove}
            disabled={loading}
            variant="outline"
            className="text-green-600 border-green-600 hover:bg-green-50"
          >
            Reactivate Member
          </Button>
        )}

        {/* Soft Delete */}
        {status !== "deleted" && (
          <Button
            type="button"
            onClick={() => setDialogState({ isOpen: true, mode: "soft" })}
            disabled={loading}
            variant="outline"
            className="text-amber-700 border-amber-300 hover:bg-amber-50"
          >
            Soft Delete
          </Button>
        )}

        {/* Delete Completely (Hard Delete) */}
        <Button
          type="button"
          onClick={() => setDialogState({ isOpen: true, mode: "hard" })}
          disabled={loading}
          className="bg-red-700 hover:bg-red-800 text-white gap-1.5 font-bold shadow-xs cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete Completely</span>
        </Button>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteMemberDialog
        profileId={profileId}
        publicId={publicId}
        memberName={memberName}
        mode={dialogState.mode}
        isOpen={dialogState.isOpen}
        onClose={() => setDialogState((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  )
}
