import { publicPageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"

export const metadata = publicPageMetadata("/privacy", "Privacy Policy", "Read how Iruvar handles member contact details, profile visibility, and identity documents submitted for verification.");

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)] mb-8"><T>{"Privacy Policy"}</T></h1>
        <div className="prose text-[var(--color-primary-text)] max-w-none text-sm leading-relaxed">
          <p><em><T>{"Last Updated: September 28, 2026"}</T></em></p>
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4"><T>{"1. Data Protection"}</T></h2>
          <p><T>{"At Iruvar, we take your privacy extremely seriously. We do not sell your personal data to third parties. Your private contact information (phone number, email, address) is completely hidden from public view and from other members of the platform."}</T></p>
          
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4"><T>{"2. Profile Visibility"}</T></h2>
          <p><T>{"Only verified, active members of Iruvar are permitted to view full profiles in our directory. We do not expose member profiles to search engines like Google."}</T></p>
          
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4"><T>{"3. Document Verification"}</T></h2>
          <p><T>{"Any identity documents uploaded for verification purposes are securely stored and only accessible by authorized administrative staff. These documents are never shared publicly."}</T></p>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
