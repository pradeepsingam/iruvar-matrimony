"use client"
import { useTranslation } from "@/components/i18n/language-provider";

import { LogOut, Menu, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { openMobileDrawer } from "@/components/shared/mobile-drawer"
import { logoutAction } from "@/actions/auth"
import Link from "next/link"
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { NotificationBell } from "@/components/member/notification-bell"

interface TopbarProps {
  profileName: string;
  publicId: string;
  userId: string;
}

export function MemberTopbar({ profileName, publicId, userId }: TopbarProps) {
  const { t } = useTranslation();
  const handleLogout = async () => {
    await logoutAction()
    window.location.href = "/login"
  }

  return (
    <header className="h-16 flex items-center justify-between px-3 sm:px-6 bg-[var(--color-surface)] border-b border-[var(--color-border)] sticky top-0 z-40">
      <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
        <Button variant="ghost" size="icon" className="shrink-0" onClick={openMobileDrawer} aria-label={t("Open menu")}>
          <Menu className="w-5 h-5" />
        </Button>
        <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-28 sm:w-36 h-auto object-contain" />
      </div>

      <div className="hidden lg:block flex-1" />

      <div className="flex items-center gap-2 sm:gap-4">
        <LanguageSwitch />
        <NotificationBell userId={userId} />
        
        <div className="flex items-center gap-3 border-l border-[var(--color-border)] pl-2 sm:pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-[var(--color-primary-text)]">{profileName}</p>
            <p className="text-xs font-mono text-[var(--color-muted-text)]">{publicId}</p>
          </div>
          <Link href="/member/profile" className="hidden sm:block">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border border-[var(--color-border)]">
              <User className="w-4 h-4 text-gray-500" />
            </div>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-[var(--color-muted-text)] hover:text-[var(--color-primary)] sm:ml-2" aria-label={t("Log out")}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
