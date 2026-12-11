"use client"
import { useTranslation } from "@/components/i18n/language-provider";

import { useState, useEffect } from "react"
import { Star } from "lucide-react"
import { toggleFavourite, checkFavouriteStatus } from "@/actions/member/favourites"

export function FavouriteButton({ targetProfileId }: { targetProfileId: string }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false)
  const [isFavourited, setIsFavourited] = useState(false)
  const [initialChecked, setInitialChecked] = useState(false)

  useEffect(() => {
    async function check() {
      const status = await checkFavouriteStatus(targetProfileId)
      setIsFavourited(status)
      setInitialChecked(true)
    }
    check()
  }, [targetProfileId])

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault() // prevent link clicks if nested
    if (!initialChecked || loading) return
    
    setLoading(true)
    const res = await toggleFavourite(targetProfileId, isFavourited)
    if (res.error) {
      alert(res.error)
    } else {
      setIsFavourited(!isFavourited)
    }
    setLoading(false)
  }

  if (!initialChecked) {
    return (
      <button className="text-gray-200 transition-colors pointer-events-none p-1">
        <Star className="w-5 h-5" />
      </button>
    )
  }

  return (
    <button 
      onClick={handleToggle} 
      disabled={loading}
      className={`transition-colors p-1 ${isFavourited ? 'text-yellow-400 hover:text-yellow-500' : 'text-gray-300 hover:text-yellow-400'}`}
      title={isFavourited ? t("Remove from favourites") : t("Save profile")}
    >
      <Star className={`w-5 h-5 ${isFavourited ? 'fill-current' : ''}`} />
    </button>
  )
}
