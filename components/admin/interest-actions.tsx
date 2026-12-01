"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { updateInterestStatus } from "@/actions/admin/interests"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

export function InterestAdminActions({ interestId, currentStatus, currentAdminNotes }: { interestId: string, currentStatus: string, currentAdminNotes: string }) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(currentStatus)
  const [notes, setNotes] = useState(currentAdminNotes || "")

  const handleUpdate = async () => {
    setLoading(true)
    await updateInterestStatus(interestId, status, notes)
    setLoading(false)
  }

  return (
    <div className="flex gap-2 items-center">
      <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-32 h-8 text-xs">
        <option value="pending">Pending</option>
        <option value="contacted">Contacted</option>
        <option value="accepted">Accepted</option>
        <option value="declined">Declined</option>
        <option value="closed">Closed</option>
      </Select>
      <Input 
        value={notes} 
        onChange={(e) => setNotes(e.target.value)} 
        placeholder="Internal notes..." 
        className="w-48 h-8 text-xs" 
      />
      <Button onClick={handleUpdate} disabled={loading || (status === currentStatus && notes === currentAdminNotes)} size="sm" className="h-8 text-xs">
        Save
      </Button>
    </div>
  )
}
