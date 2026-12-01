"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"

const OPEN_EVENT = "open-mobile-drawer"

/** Opens the page's mobile navigation drawer (used by the top bar menu buttons). */
export function openMobileDrawer() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

/** Slide-in navigation panel for screens narrower than lg. Closes on navigation, Escape or backdrop tap. */
export function MobileDrawer({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  // Close after navigating to another page
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div className={`lg:hidden fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-[var(--color-surface)] shadow-xl flex flex-col transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute top-4 right-3 p-2 rounded-md text-[var(--color-muted-text)] hover:text-[var(--color-primary)] hover:bg-[var(--color-background)]"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </aside>
    </div>
  )
}
