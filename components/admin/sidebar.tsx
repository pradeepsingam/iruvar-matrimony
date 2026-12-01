"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { MobileDrawer } from "@/components/shared/mobile-drawer"
import { canAccessRoute, type AdminRole } from "@/lib/roles"
import { 
  LayoutDashboard, Users, UserCheck, Heart,
  Sparkles, SlidersHorizontal, UserPlus, Ban,
  FileText, Star,
  ShieldAlert, Settings, LogOut, Database, UserCog
} from "lucide-react"

const sidebarSections = [
  {
    title: "MAIN",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Members", href: "/admin/members", icon: Users },
      { name: "Pending Verification", href: "/admin/verification", icon: UserCheck },
      { name: "Interests", href: "/admin/interests", icon: Heart },
    ]
  },
  {
    title: "MATCHMAKING",
    items: [
      { name: "Match Suggestions", href: "/admin/matches", icon: Sparkles },
      { name: "Partner Preferences", href: "/admin/preferences", icon: SlidersHorizontal },
    ]
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Admin Created Profiles", href: "/admin/created", icon: UserPlus },
      { name: "Suspended Profiles", href: "/admin/suspended", icon: Ban },
      { name: "Reports", href: "/admin/reports", icon: FileText },
    ]
  },
  {
    title: "WEBSITE",
    items: [
      { name: "Success Stories", href: "/admin/success", icon: Star },
    ]
  },
  {
    title: "SYSTEM",
    items: [
      { name: "Form Options", href: "/admin/form-options", icon: Database },
      { name: "Admin Users", href: "/admin/users", icon: ShieldAlert },
      { name: "Audit Logs", href: "/admin/audit", icon: FileText },
      { name: "Settings", href: "/admin/settings", icon: Settings },
      { name: "My Account", href: "/admin/account", icon: UserCog },
    ]
  }
]

export function AdminSidebar({ role }: { role: AdminRole }) {
  const pathname = usePathname()
  const sections = sidebarSections
    .map((section) => ({ ...section, items: section.items.filter((item) => canAccessRoute(role, item.href)) }))
    .filter((section) => section.items.length > 0)

  const content = (
    <>
      <div className="h-20 flex items-center justify-center px-6 border-b border-[var(--color-border)] shrink-0">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-40 h-auto object-contain" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--color-secondary)] bg-orange-50 px-2 py-0.5 rounded-sm">
            Admin
          </span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 scrollbar-hide">
        {sections.map((section) => (
          <div key={section.title}>
            <h4 className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-3 px-2">
              {section.title}
            </h4>
            <nav className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname.startsWith(item.href)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-2 py-2 rounded-md text-sm transition-colors",
                      isActive 
                        ? "bg-red-50 text-[var(--color-primary)] font-medium" 
                        : "text-[var(--color-primary-text)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)]"
                    )}
                  >
                    <item.icon className={cn("w-4 h-4", isActive ? "text-[var(--color-primary)]" : "text-[var(--color-muted-text)]")} />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>
        ))}
      </div>
    </>
  )

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-[var(--color-surface)] border-r border-[var(--color-border)] flex-col hidden lg:flex">
        {content}
      </aside>
      <MobileDrawer label="Admin menu">{content}</MobileDrawer>
    </>
  )
}
