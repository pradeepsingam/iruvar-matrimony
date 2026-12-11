"use client"

import { T } from "@/components/i18n/language-provider";

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, Star, MapPin, Briefcase, UserCheck } from "lucide-react"
import { InterestButton } from "@/components/member/interest-button"
import { FavouriteButton } from "@/components/member/favourite-button"
import { mediaUrl } from "@/lib/media-url"

export function ProfileCard({ profile }: { profile: any }) {
  // Calculate age safely
  const calculateAge = (dob: string) => {
    if (!dob) return "N/A"
    const diffMs = Date.now() - new Date(dob).getTime()
    const ageDt = new Date(diffMs)
    return Math.abs(ageDt.getUTCFullYear() - 1970)
  }

  const age = calculateAge(profile.date_of_birth)
  const one = (v: any) => (Array.isArray(v) ? v[0] : v)
  const locationText = [profile.current_city || profile.current_district, profile.current_country].filter(Boolean).join(", ")
  const occupation = one(profile.profile_employment)?.occupation
  const faithText = [one(profile.religion)?.name, one(profile.community)?.name].filter(Boolean).join(", ")
  const isFemale = profile.gender?.toLowerCase() === "female"

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg overflow-hidden hover:border-[var(--color-primary)] transition-colors flex flex-col h-full">
      
      {/* Photo area */}
      <div className="aspect-[3/4] bg-gray-100 relative group overflow-hidden">
        {(() => {
          const visiblePhotos = (profile.profile_photos || []).filter((p: any) => p.visibility !== "hidden")
          const primaryPhoto = visiblePhotos.find((p: any) => p.is_primary) || visiblePhotos[0]
          if (primaryPhoto) {
            return (
              <img 
                src={mediaUrl(primaryPhoto.object_key)}
                alt="Profile"
                className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
            )
          }
          return (
            <img
              src={isFemale ? "/avatar-female.jpg" : "/avatar-male.jpg"}
              alt={profile.gender || "Member"}
              className="w-full h-full object-cover object-top"
            />
          )
        })()}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-sm flex items-center gap-1.5 shadow-sm">
          <UserCheck className="w-3 h-3 text-green-600" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-green-700"><T>{"Verified"}</T></span>
        </div>
      </div>

      {/* Info area */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary)] leading-tight">{profile.public_id}</h3>
            <p className="text-sm font-medium text-[var(--color-primary-text)]">{age}<T>{" yrs"}</T>{profile.height_cm ? ` • ${profile.height_cm} cm` : ""}</p>
          </div>
          <FavouriteButton targetProfileId={profile.id} />
        </div>

        <div className="space-y-2 text-sm text-[var(--color-muted-text)] flex-1">
          {locationText && (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="truncate">{locationText}</span>
            </div>
          )}
          {occupation && (
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 shrink-0" />
              <span className="truncate">{occupation}</span>
            </div>
          )}
          {faithText && (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 shrink-0 flex items-center justify-center">🕉️</div>
              <span className="truncate">{faithText}</span>
            </div>
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-[var(--color-border)] grid grid-cols-2 gap-2">
          <Link href={`/member/search/${profile.public_id}`} className="block">
            <Button variant="outline" className="w-full text-xs" size="sm"><T>{"View Profile"}</T></Button>
          </Link>
          <InterestButton targetProfileId={profile.id} />
        </div>
      </div>
    </div>
  )
}
