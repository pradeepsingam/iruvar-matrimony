"use client"

import Link from "next/link"
import { LogOut, Menu, Bell, UserCog } from "lucide-react"
import { Button } from "@/components/ui/button"
import { openMobileDrawer } from "@/components/shared/mobile-drawer"
import { logoutAction } from "@/actions/auth"

interface TopbarProps {
  role: string;
}

export function AdminTopbar({ role }: TopbarProps) {
  const handleLogout = async () => {
    await logoutAction()
    window.location.href = "/login"
  }

  return (
    <header className="h-16 flex items-center justify-between px-3 sm:px-6 bg-[var(--color-surface)] border-b border-[var(--color-border)] sticky top-0 z-40">
      <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
        <Button variant="ghost" size="icon" className="shrink-0" onClick={openMobileDrawer} aria-label="Open menu">
          <Menu className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-2">
          <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-28 sm:w-36 h-auto object-contain" />
          <span className="text-xs uppercase font-bold tracking-wider text-[var(--color-primary)]">Admin</span>
        </div>
      </div>

      {/* Spacer for desktop */}
      <div className="hidden lg:block flex-1" />

      <div className="flex items-center gap-1 sm:gap-4">
        <Button variant="ghost" size="icon" className="relative text-[var(--color-muted-text)] hover:text-[var(--color-primary)]">
          <Bell className="w-5 h-5" />
        </Button>
        
        <div className="flex items-center gap-3 border-l border-[var(--color-border)] pl-2 sm:pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-[var(--color-primary-text)] capitalize">{role}</p>
          </div>
          <Link href="/admin/account" title="My account" aria-label="My account">
            <Button variant="ghost" size="icon" className="text-[var(--color-muted-text)] hover:text-[var(--color-primary)]">
              <UserCog className="w-4 h-4" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={handleLogout} className="text-[var(--color-muted-text)] hover:text-[var(--color-primary)]" aria-label="Log out">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
