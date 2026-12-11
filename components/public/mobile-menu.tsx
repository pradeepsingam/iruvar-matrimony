"use client";

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/success-stories", label: "Success Stories" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
];

/** Hamburger menu for the public header on screens narrower than md. */
export function PublicMobileMenu({
  className = "md:hidden",
  links = LINKS,
}: { className?: string; links?: { href: string; label: string }[] } = {}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="public-mobile-menu"
        aria-label={t(open ? "Close menu" : "Open menu")}
        className="p-2 -mr-2 min-w-11 min-h-11 rounded-md text-[#1A1A1A] hover:text-[var(--color-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <nav
            id="public-mobile-menu"
            className="absolute left-4 right-4 top-full mt-2 z-50 rounded-xl border border-[var(--color-border)] bg-white shadow-xl p-2"
          >
            {links.map((l) => {
              const active =
                l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block px-4 py-3 rounded-lg text-sm font-semibold ${
                    active
                      ? "bg-red-50 text-[var(--color-primary)]"
                      : "text-[#1A1A1A] hover:bg-[var(--color-background)]"
                  }`}
                >
                  <T>{l.label}</T>
                </Link>
              );
            })}
            <div className="border-t border-[var(--color-border)] mt-2 pt-2">
              <a
                href="/login"
                className="block px-4 py-3 rounded-lg text-sm font-bold text-[var(--color-primary)] hover:bg-[var(--color-background)]"
              ><T>{"Log In"}</T></a>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
