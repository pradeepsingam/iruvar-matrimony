import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)] mb-8">Terms of Service</h1>
        <div className="prose text-[var(--color-primary-text)] max-w-none text-sm leading-relaxed">
          <p><em>Last Updated: September 28, 2026</em></p>
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>By registering on Iruvar, you agree to abide by these Terms of Service. This platform is exclusively for individuals seeking a matrimonial connection.</p>
          
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4">2. Eligibility</h2>
          <p>You must be at least 18 years of age to register. You must provide accurate, current, and genuine information during the onboarding and verification process.</p>
          
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)] mt-8 mb-4">3. Conduct</h2>
          <p>Iruvar enforces a strict code of conduct. Any harassment, abusive language, or non-matrimonial behavior will result in immediate and permanent account suspension without warning.</p>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
