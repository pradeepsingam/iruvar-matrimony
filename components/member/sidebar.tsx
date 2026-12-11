"use client"

import { T } from "@/components/i18n/language-provider";

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { MobileDrawer } from "@/components/shared/mobile-drawer"
import { 
  LayoutDashboard, Search, Heart, Star, 
  MessageCircle, Sliders, Bell, Settings, User, Camera, Bookmark
} from "lucide-react"

const memberNavigation = [
  { name: "Dashboard", href: "/member/dashboard", icon: LayoutDashboard },
  { name: "Search Profiles", href: "/member/search", icon: Search },
  { name: "My Matches", href: "/member/matches", icon: Star },
  { name: "Interests Received", href: "/member/interests/received", icon: Heart },
  { name: "Interests Sent", href: "/member/interests/sent", icon: MessageCircle },
  { name: "Shortlisted", href: "/member/favourites", icon: Bookmark },
  { name: "Notifications", href: "/member/notifications", icon: Bell },
  { name: "My Profile", href: "/member/profile", icon: User },
  { name: "My Photos", href: "/member/photos", icon: Camera },
  { name: "Partner Preferences", href: "/member/preferences", icon: Sliders },
]

export function MemberSidebar({ isRestricted, isAdmin = false }: { isRestricted: boolean, isAdmin?: boolean }) {
  const pathname = usePathname()

  const content = (
    <>
      <div className="h-20 flex items-center justify-center px-6 border-b border-[var(--color-border)] shrink-0">
        <Link href="/member/dashboard" className="flex items-center">
          <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-40 h-auto object-contain" />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {!isRestricted ? memberNavigation.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-red-50 text-[var(--color-primary)]" 
                  : "text-[var(--color-primary-text)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)]"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-[var(--color-primary)]" : "text-[var(--color-muted-text)]")} />
              <T>{item.name}</T>
            </Link>
          )
        }) : (
          <div className="px-3 py-2 text-sm text-[var(--color-muted-text)]"><T>{"Complete verification to access all features."}</T></div>
        )}
      </div>
      
      <div className="p-4 border-t border-[var(--color-border)] space-y-1">
        {isAdmin && (
          <Link href="/admin/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors mb-2">
            <Sliders className="w-5 h-5 text-white" /><T>{" Admin Portal"}</T></Link>
        )}
        <Link href="/member/settings" className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-[var(--color-primary-text)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)]">
          <Settings className="w-5 h-5 text-[var(--color-muted-text)]" /><T>{" Settings"}</T></Link>
      </div>
    </>
  )

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-[var(--color-surface)] border-r border-[var(--color-border)] flex-col hidden lg:flex">
        {content}
      </aside>
      <MobileDrawer label="Member menu">{content}</MobileDrawer>
    </>
  )
}
