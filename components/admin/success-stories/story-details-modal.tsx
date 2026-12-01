"use client"

import { useState } from "react"
import { Calendar, Eye, EyeOff, Edit, X, ImageIcon, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SuccessStory } from "@/schemas/success-story"

interface StoryDetailsModalProps {
  story: SuccessStory | null
  isOpen: boolean
  onClose: () => void
  onEdit: (story: SuccessStory) => void
}

export function StoryDetailsModal({
  story,
  isOpen,
  onClose,
  onEdit,
}: StoryDetailsModalProps) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0)

  if (!isOpen || !story) return null

  const photos = story.photos || []
  const hasPhotos = photos.length > 0

  const handleNextPhoto = () => {
    setActivePhotoIdx((prev) => (prev + 1) % photos.length)
  }

  const handlePrevPhoto = () => {
    setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--color-border)] bg-[var(--color-background)]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                story.is_hidden
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {story.is_hidden ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Hidden
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Published
                </>
              )}
            </span>
            <div className="flex items-center gap-1 text-xs text-[var(--color-muted-text)] ml-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>{new Date(story.published_date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose()
                onEdit(story)
              }}
              className="gap-1.5"
            >
              <Edit className="w-3.5 h-3.5" />
              Edit
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)] rounded-md hover:bg-neutral-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Photos Showcase */}
          {hasPhotos && (
            <div className="space-y-3">
              <div className="relative aspect-16/9 bg-neutral-900 rounded-lg overflow-hidden flex items-center justify-center group shadow-inner">
                {/* Main active photo */}
                <img
                  src={photos[activePhotoIdx]?.url}
                  alt={photos[activePhotoIdx]?.name || story.heading}
                  className="w-full h-full object-contain max-h-[380px]"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevPhoto}
                      className="absolute left-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
                      aria-label="Previous photo"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={handleNextPhoto}
                      className="absolute right-3 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors"
                      aria-label="Next photo"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/70 text-white text-xs rounded-full">
                      {activePhotoIdx + 1} / {photos.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails row */}
              {photos.length > 1 && (
                <div className="flex gap-2 justify-center">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.id || idx}
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`relative w-16 h-16 rounded-md overflow-hidden border-2 transition-all ${
                        activePhotoIdx === idx
                          ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt="Thumbnail"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Heading */}
          <div>
            <h2 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">
              {story.heading}
            </h2>
            <div className="mt-3 p-4 bg-amber-50/70 border-l-4 border-[var(--color-secondary-gold)] rounded-r-md">
              <p className="italic text-[var(--color-primary-text)] text-sm leading-relaxed">
                &ldquo;{story.description}&rdquo;
              </p>
            </div>
          </div>

          {/* Detailed Narrative */}
          <div className="space-y-4 pt-2 border-t border-[var(--color-border)]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted-text)]">
              Full Story Narrative
            </h4>
            <div className="text-[var(--color-primary-text)] text-sm leading-relaxed whitespace-pre-line space-y-4 font-sans">
              {story.contents}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-background)] flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close Preview
          </Button>
        </div>
      </div>
    </div>
  )
}
