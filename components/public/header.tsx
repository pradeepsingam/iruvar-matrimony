
import { T } from "@/components/i18n/language-provider";
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getSiteSettings } from "@/lib/settings"
import { PublicMobileMenu } from "@/components/public/mobile-menu"
import { LanguageSwitch } from "@/components/i18n/language-switch"

export async function PublicHeader() {
  const settings = await getSiteSettings()
  const announcement = settings.announcement_enabled ? settings.announcement_text : ""

  return (
    <header className="absolute top-0 w-full z-50 py-6 px-6 lg:px-12">
      {announcement && (
        <div role="status" className="-mt-6 mb-4 -mx-6 lg:-mx-12 px-6 py-2 bg-[var(--color-primary)] text-white text-center text-sm">
          {announcement}
        </div>
      )}
      <div className="relative max-w-7xl mx-auto flex items-center justify-between">
        
        {/* LOGO */}
        <Link href="/" className="flex items-center group">
          <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-36 md:w-52 h-auto object-contain transition-transform group-hover:scale-105" />
        </Link>
        
        {/* NAVIGATION */}
        <nav className="public-navigation hidden xl:flex items-center gap-6 font-semibold text-[#1A1A1A] text-sm">
          <Link href="/" className="relative text-[var(--color-primary)]"><T>{"Home"}</T><span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[var(--color-primary)] rounded-full"></span>
          </Link>
          <Link href="/about" className="hover:text-[var(--color-primary)] transition-colors"><T>{"About Us"}</T></Link>
          <Link href="/success-stories" className="hover:text-[var(--color-primary)] transition-colors"><T>{"Success Stories"}</T></Link>
          <Link href="/privacy" className="hover:text-[var(--color-primary)] transition-colors"><T>{"Privacy"}</T></Link>
          <Link href="/contact" className="hover:text-[var(--color-primary)] transition-colors"><T>{"Contact"}</T></Link>
        </nav>

        {/* CTA BUTTONS */}
        <div className="flex items-center gap-3 sm:gap-6">
          <LanguageSwitch />
          <a href="/login" className="font-bold text-sm text-[#1A1A1A] hover:text-[var(--color-primary)] transition-colors hidden sm:block"><T>{"Log In"}</T></a>
          <Link href="/register" className="hidden sm:block">
            <Button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary)]/90 text-white rounded-xl px-5 sm:px-8 py-5 shadow-[0_8px_20px_rgb(128,0,32,0.25)] font-bold"><T>{"Register"}</T></Button>
          </Link>
          <PublicMobileMenu className="xl:hidden" />
        </div>
        
      </div>
    </header>
  )
}
