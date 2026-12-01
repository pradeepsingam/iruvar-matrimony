"use client"

import { useState } from "react"
import { Calendar, ChevronLeft, ChevronRight, Heart, Sparkles } from "lucide-react"
import { SuccessStory } from "@/schemas/success-story"

interface SuccessStoryCardProps {
  story: SuccessStory
}

export function PublicSuccessStoryCard({ story }: SuccessStoryCardProps) {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0)
  const [isExpanded, setIsExpanded] = useState(false)

  const photos = story.photos || []
  const hasMultiplePhotos = photos.length > 1

  const handleNext = () => {
    setActivePhotoIdx((prev) => (prev + 1) % photos.length)
  }

  const handlePrev = () => {
    setActivePhotoIdx((prev) => (prev - 1 + photos.length) % photos.length)
  }

  const formattedDate = new Date(story.published_date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  return (
    <article className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Photo Showcase */}
      {photos.length > 0 && (
        <div className="relative aspect-16/10 bg-neutral-900 overflow-hidden group">
          <img
            src={photos[activePhotoIdx].url}
            alt={photos[activePhotoIdx].name || story.heading}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {hasMultiplePhotos && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-xs transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-xs transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 p-1 rounded-full bg-black/40 backdrop-blur-xs">
                {photos.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      activePhotoIdx === idx
                        ? "bg-white w-5"
                        : "bg-white/60 hover:bg-white/90"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Card Content */}
      <div className="p-6 md:p-8 space-y-4">
        {/* Date and Badge */}
        <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted-text)]">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[var(--color-primary)]" />
            <span>{formattedDate}</span>
          </div>
          <span className="flex items-center gap-1 text-[var(--color-secondary-gold)] font-semibold uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3.5 h-3.5" />
            Iruvar Union
          </span>
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-serif font-bold text-[var(--color-primary-text)] leading-snug">
          {story.heading}
        </h2>

        {/* Description Highlight */}
        <blockquote className="p-4 bg-[var(--color-background)] border-l-4 border-[var(--color-secondary-gold)] rounded-r-lg italic text-[var(--color-primary-text)] text-sm leading-relaxed">
          &ldquo;{story.description}&rdquo;
        </blockquote>

        {/* Narrative Contents */}
        <div className="relative text-sm text-[var(--color-primary-text)] leading-relaxed space-y-3 font-sans">
          <p className={`whitespace-pre-line ${!isExpanded ? "line-clamp-4" : ""}`}>
            {story.contents}
          </p>

          {story.contents.length > 250 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs font-bold text-[var(--color-primary)] hover:underline inline-flex items-center gap-1 mt-1 cursor-pointer"
            >
              {isExpanded ? "Show less" : "Read full story &rarr;"}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
