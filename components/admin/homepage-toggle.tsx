"use client"

import { useState } from "react"
import { toggleHomepageFeaturedAction } from "@/actions/admin/members"
import { Sparkles, Loader2, Check, Eye, EyeOff } from "lucide-react"

interface HomepageToggleProps {
  profileId: string
  initialFeatured: boolean
  variant?: "badge" | "button" | "switch"
  label?: string
  className?: string
}

export function HomepageToggle({
  profileId,
  initialFeatured,
  variant = "badge",
  label,
  className = ""
}: HomepageToggleProps) {
  const [isFeatured, setIsFeatured] = useState(initialFeatured)
  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isLoading) return

    const prev = isFeatured
    const next = !prev
    setIsFeatured(next)
    setIsLoading(true)

    try {
      const res = await toggleHomepageFeaturedAction(profileId, next)
      if (res?.error) {
        setIsFeatured(prev)
        alert(res.error)
      } else if (res?.isFeatured !== undefined) {
        setIsFeatured(res.isFeatured)
      }
    } catch (err) {
      setIsFeatured(prev)
      console.error("Error toggling homepage status:", err)
    } finally {
      setIsLoading(false)
    }
  }

  if (variant === "switch") {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <button
          type="button"
          onClick={handleToggle}
          disabled={isLoading}
          aria-label={isFeatured ? "Disable homepage showcase" : "Enable homepage showcase"}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2 ${
            isFeatured ? "bg-[var(--color-primary)]" : "bg-gray-200"
          } ${isLoading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isFeatured ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
        <span className="text-sm font-medium text-[var(--color-primary-text)] flex items-center gap-1.5">
          {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--color-muted-text)]" />}
          {isFeatured ? (
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Showing on Homepage
            </span>
          ) : (
            <span className="text-gray-500">Not on Homepage</span>
          )}
        </span>
      </div>
    )
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={isLoading}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
          isFeatured
            ? "bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 shadow-xs"
            : "bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200"
        } ${isLoading ? "opacity-60 cursor-not-allowed" : ""} ${className}`}
        title={isFeatured ? "Click to remove from homepage showcase" : "Click to feature on homepage showcase"}
      >
        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : isFeatured ? (
          <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
        ) : (
          <Eye className="w-3.5 h-3.5 text-gray-500" />
        )}
        <span>{label || (isFeatured ? "Featured on Home" : "Show on Home")}</span>
      </button>
    )
  }

  // Default: "badge" (Compact clickable badge for tables)
  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
        isFeatured
          ? "bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 shadow-xs"
          : "bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100 hover:text-gray-700"
      } ${isLoading ? "opacity-60 cursor-not-allowed" : ""} ${className}`}
      title={isFeatured ? "Click to remove from homepage" : "Click to show on homepage"}
    >
      {isLoading ? (
        <Loader2 className="w-3 h-3 animate-spin" />
      ) : isFeatured ? (
        <Sparkles className="w-3 h-3 text-amber-600 fill-amber-500" />
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
      )}
      <span>{isFeatured ? "Shown" : "Hidden"}</span>
    </button>
  )
}
