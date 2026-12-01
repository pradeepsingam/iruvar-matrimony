"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Trash2, Eye } from "lucide-react"
import { DeleteMemberDialog } from "@/components/admin/delete-member-dialog"

interface MemberTableActionsProps {
  profileId: string
  publicId?: string
  memberName?: string
  canDelete?: boolean
}

export function MemberTableActions({
  profileId,
  publicId,
  memberName,
  canDelete = true,
}: MemberTableActionsProps) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<"soft" | "hard">("hard")

  return (
    <>
      <div className="flex items-center justify-end gap-1.5">
        <Link href={`/admin/members/${profileId}`}>
          <Button size="sm" variant="outline" className="h-8 px-2.5 text-xs gap-1">
            <Eye className="w-3.5 h-3.5" />
            <span>View</span>
          </Button>
        </Link>
        {canDelete && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setDialogMode("hard")
              setDialogOpen(true)
            }}
            className="h-8 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
            title="Delete profile (soft or permanent)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        )}
      </div>

      <DeleteMemberDialog
        profileId={profileId}
        publicId={publicId}
        memberName={memberName}
        mode={dialogMode}
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
    </>
  )
}
