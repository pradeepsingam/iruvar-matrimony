"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { addAdminNote } from "@/actions/admin/members"

export function AdminNotesForm({ profileId }: { profileId: string }) {
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!note.trim()) return
    setLoading(true)
    await addAdminNote(profileId, note)
    setNote("")
    setLoading(false)
  }

  return (
    <div className="mt-4">
      <Textarea 
        placeholder="Add an internal note about this profile..." 
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="mb-2"
      />
      <Button onClick={handleSubmit} disabled={loading || !note.trim()} size="sm">Add Note</Button>
    </div>
  )
}
