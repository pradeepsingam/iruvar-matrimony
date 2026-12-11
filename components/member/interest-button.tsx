"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"
import { expressInterest } from "@/actions/member/interests"

export function InterestButton({ targetProfileId, initialSent = false }: { targetProfileId: string, initialSent?: boolean }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(initialSent)
  const [upgradeRequired, setUpgradeRequired] = useState(false)

  const handleInterest = async () => {
    if (sent) return
    setLoading(true)
    const res = await expressInterest(targetProfileId)
    setLoading(false)
    if (res.error) {
      if (res.upgradeRequired) setUpgradeRequired(true)
      else alert(res.error)
    } else {
      setSent(true)
    }
  }

  if (upgradeRequired) {
    return <Link href="/member/billing" className="text-sm font-semibold text-primary underline"><T>{"Upgrade to send interests"}</T></Link>
  }

  if (sent) {
    return (
      <Button className="w-full text-xs gap-1.5 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100" size="sm" disabled>
        <Heart className="w-3.5 h-3.5 fill-current" /><T>{" Sent"}</T></Button>
    )
  }

  return (
    <Button onClick={handleInterest} disabled={loading} className="w-full text-xs gap-1.5" size="sm">
      <Heart className="w-3.5 h-3.5" /> {loading ? t("Sending...") : t("Interest")}
    </Button>
  )
}
