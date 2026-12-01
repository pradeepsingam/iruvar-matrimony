"use client"

import { useState } from "react"
import { AlertCircle, Loader2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SuccessStory } from "@/schemas/success-story"
import { deleteSuccessStoryAction } from "@/actions/admin/success-stories"

interface DeleteStoryDialogProps {
  story: SuccessStory | null
  isOpen: boolean
  onClose: () => void
  onDeleted: (storyId: string) => void
}

export function DeleteStoryDialog({
  story,
  isOpen,
  onClose,
  onDeleted,
}: DeleteStoryDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen || !story) return null

  const handleDelete = async () => {
    setIsDeleting(true)
    setError(null)
    try {
      const res = await deleteSuccessStoryAction(story.id)
      if (!res.success) {
        setError(res.error || "Failed to delete story")
        setIsDeleting(false)
        return
      }
      onDeleted(story.id)
      onClose()
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg max-w-md w-full shadow-xl overflow-hidden p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-red-100 text-red-600 rounded-full shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-serif font-bold text-[var(--color-primary-text)]">
              Delete Success Story?
            </h3>
            <p className="text-sm text-[var(--color-muted-text)] mt-1">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[var(--color-primary-text)]">
                &ldquo;{story.heading}&rdquo;
              </span>
              ? This action will remove the story and its photos permanently.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4 mr-1.5" />
                Delete Story
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
