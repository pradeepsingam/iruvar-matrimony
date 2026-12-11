import { T } from "@/components/i18n/language-provider";
import { Info, UserCheck } from "lucide-react"
import { isDemoProfile } from "@/lib/demo-profiles"

export function VerifiedBadge({ publicId }: { publicId: string }) {
  const demo = isDemoProfile(publicId)
  return (
    <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-sm flex items-center gap-1.5 shadow-sm">
      {demo ? <Info className="w-3 h-3 text-amber-700" /> : <UserCheck className="w-3 h-3 text-green-600" />}
      <span className={`text-[10px] font-bold uppercase tracking-wider ${demo ? "text-amber-800" : "text-green-700"}`}>
        <T>{demo ? "Demo profile" : "Verified"}</T>
      </span>
    </div>
  )
}
