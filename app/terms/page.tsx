import { publicPageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"

export const metadata = publicPageMetadata("/terms", "Terms of Service", "Read the eligibility requirements, registration terms, and member conduct rules for using Iruvar Tamil matrimony.");

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)] mb-8"><T>{"Terms of Service"}</T></h1>
        <div className="prose text-[var(--color-primary-text)] max-w-none text-sm leading-relaxed">
          <p><em><T>{"Last Updated: September 28, 2026"}</T></em></p>
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4"><T>{"1. Acceptance of Terms"}</T></h2>
          <p><T>{"By registering on Iruvar, you agree to abide by these Terms of Service. This platform is exclusively for individuals seeking a matrimonial connection."}</T></p>
          
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4"><T>{"2. Eligibility"}</T></h2>
          <p><T>{"You must be at least 18 years of age to register. You must provide accurate, current, and genuine information during the onboarding and verification process."}</T></p>
          
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4"><T>{"3. Conduct"}</T></h2>
          <p><T>{"Iruvar enforces a strict code of conduct. Any harassment, abusive language, or non-matrimonial behavior will result in immediate and permanent account suspension without warning."}</T></p>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
