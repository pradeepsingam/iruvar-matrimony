import Link from "next/link";
import { publicPageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"

export const metadata = publicPageMetadata("/about", "About Iruvar Tamil Matrimony", "Learn how Iruvar connects Sri Lankan Tamils seeking marriage, with manual profile verification, private contact details, and support for families.");

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)] mb-8"><T>{"About Iruvar"}</T></h1>
        <div className="prose prose-lg text-[var(--color-primary-text)] max-w-none">
          <p><T>{"Iruvar is a Tamil matrimony service for Sri Lankans living in Sri Lanka and overseas. You can create a profile for yourself or, with their consent, a family member."}</T></p>
          <p><T>{"After verifying your email, add your personal details, family background, photos, and partner preferences. Submit your identity documents so our team can review your profile."}</T></p>
          <h2 className="text-2xl font-serif font-bold text-[var(--color-primary)] mt-12 mb-4"><T>{"Our Commitment to Authenticity"}</T></h2>
          <p><T>{"Our team manually reviews profiles and identity documents before approving members. Approved members can browse profiles and express interest in a potential match."}</T></p>
          <p><T>{"Your phone number, email, and address are hidden from other members. When you express interest, our team helps arrange contact. Read our privacy policy or contact us if you have questions."}</T></p>
        </div>
        <nav aria-label="Learn more about Iruvar" className="flex flex-wrap gap-6 text-lg underline underline-offset-4 text-[var(--color-primary)]">
          <Link href="/register"><T>{"Create a profile"}</T></Link>
          <Link href="/privacy"><T>{"Privacy Policy"}</T></Link>
          <Link href="/contact"><T>{"Contact us"}</T></Link>
        </nav>
      </main>
      <PublicFooter />
    </div>
  )
}
