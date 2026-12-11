
import { T } from "@/components/i18n/language-provider";
import Link from "next/link"

export function PublicFooter() {
  return (
    <footer className="bg-[var(--color-primary)] text-white py-16 px-6 lg:px-12 mt-24">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <Link href="/" className="mb-4 inline-block">
            <img src="/iruvar-logo-horizontal.png" alt="Iruvar" className="w-64 h-auto object-contain rounded-lg bg-[var(--color-background)] p-3" />
          </Link>
          <p className="text-white/80 leading-relaxed max-w-sm text-sm"><T>{"A premium, trusted platform dedicated to helping Sri Lankan Tamils find genuine connections built for a lifetime. Rooted in tradition, built with modern security."}</T></p>
        </div>

        <div>
          <h4 className="font-serif font-bold text-lg mb-4 text-[#D4AF37]"><T>{"Platform"}</T></h4>
          <ul className="space-y-3 text-sm text-white/80">
            <li><Link href="/about" className="hover:text-white transition-colors"><T>{"About Us"}</T></Link></li>
            <li><Link href="/success-stories" className="hover:text-white transition-colors"><T>{"Success Stories"}</T></Link></li>
            <li><Link href="/register" className="hover:text-white transition-colors"><T>{"Join Now"}</T></Link></li>
            <li><a href="/login" className="hover:text-white transition-colors"><T>{"Member Login"}</T></a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif font-bold text-lg mb-4 text-[#D4AF37]"><T>{"Legal & Support"}</T></h4>
          <ul className="space-y-3 text-sm text-white/80">
            <li><Link href="/contact" className="hover:text-white transition-colors"><T>{"Contact Us"}</T></Link></li>
            <li><Link href="/privacy" className="hover:text-white transition-colors"><T>{"Privacy Policy"}</T></Link></li>
            <li><Link href="/terms" className="hover:text-white transition-colors"><T>{"Terms of Service"}</T></Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-white/20 mt-12 pt-8 text-center text-sm text-white/60 space-y-2">
        <p>&copy; {new Date().getFullYear()}<T>{" Iruvar. All rights reserved."}</T></p>
        <p><T>{"Developed by "}</T><a href="https://www.assistia.lk" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors underline decoration-white/30 underline-offset-4">Assistia</a></p>
      </div>
    </footer>
  )
}
