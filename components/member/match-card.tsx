"use client"

import { T } from "@/components/i18n/language-provider";

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, Star, MapPin, Briefcase, UserCheck } from "lucide-react"
import { InterestButton } from "@/components/member/interest-button"
import { FavouriteButton } from "@/components/member/favourite-button"
import { mediaUrl } from "@/lib/media-url"

export function MatchCard({ match }: { match: any }) {
  const calculateAge = (dob: string) => {
    if (!dob) return "N/A"
    const diffMs = Date.now() - new Date(dob).getTime()
    const ageDt = new Date(diffMs)
    return Math.abs(ageDt.getUTCFullYear() - 1970)
  }

  const age = calculateAge(match.date_of_birth)
  const isFemale = match.gender?.toLowerCase() === "female"

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg overflow-hidden hover:border-[var(--color-primary)] transition-colors flex flex-col h-full">
      
      {/* Photo area */}
      <div className="aspect-[3/4] bg-gray-100 relative group overflow-hidden">
        {match.photo_object_key ? (
          <img 
            src={mediaUrl(match.photo_object_key)}
            alt="Profile"
            className="w-full h-full object-cover"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        ) : (
          <img
            src={isFemale ? "/avatar-female.jpg" : "/avatar-male.jpg"}
            alt={match.gender || "Member"}
            className="w-full h-full object-cover object-top"
          />
        )}
        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-sm flex items-center gap-1.5 shadow-sm">
          <UserCheck className="w-3 h-3 text-green-600" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-green-700"><T>{"Verified"}</T></span>
        </div>
        <div className="absolute bottom-3 right-3 bg-[var(--color-primary)]/90 backdrop-blur-sm px-2 py-1 rounded-sm flex items-center gap-1.5 shadow-sm">
          <span className="text-xs font-bold text-white">{match.match_score}<T>{"% preference match"}</T></span>
        </div>
      </div>

      {/* Info area */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary)] leading-tight">{match.public_id}</h3>
            <p className="text-sm font-medium text-[var(--color-primary-text)]">{age}<T>{" yrs • "}</T>{match.height_cm}<T>{" cm"}</T></p>
          </div>
          <FavouriteButton targetProfileId={match.profile_id} />
        </div>

        <div className="space-y-2 text-sm text-[var(--color-muted-text)] mb-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="truncate">{match.current_district}, {match.current_country}</span>
          </div>
          {match.occupation && (
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 shrink-0" />
              <span className="truncate">{match.occupation}</span>
            </div>
          )}
        </div>

        <div className="bg-green-50 border border-green-100 rounded-sm p-3 mb-4 flex-1">
          <p className="text-xs font-semibold text-green-800 mb-1"><T>{"Matches:"}</T></p>
          <p className="text-xs text-green-700 leading-relaxed">{match.matched_criteria?.join(', ') || 'None'}</p>
          
          {match.different_criteria && match.different_criteria.length > 0 && (
            <>
              <p className="text-xs font-semibold text-[var(--color-muted-text)] mt-2 mb-1"><T>{"Different:"}</T></p>
              <p className="text-xs text-[var(--color-muted-text)] leading-relaxed">{match.different_criteria.join(', ')}</p>
            </>
          )}
        </div>

        <div className="pt-4 border-t border-[var(--color-border)] grid grid-cols-2 gap-2 mt-auto">
          <Link href={`/member/search/${match.public_id}`} className="block">
            <Button variant="outline" className="w-full text-xs" size="sm"><T>{"View Profile"}</T></Button>
          </Link>
          <InterestButton targetProfileId={match.profile_id} />
        </div>
      </div>
    </div>
  )
}
