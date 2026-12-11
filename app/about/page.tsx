
import { T } from "@/components/i18n/language-provider";
import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)] mb-8"><T>{"About Iruvar"}</T></h1>
        <div className="prose prose-lg text-[var(--color-primary-text)] max-w-none">
          <p><T>{"Iruvar was founded with a singular purpose: to provide a secure, dignified, and culturally authentic platform for Sri Lankan Tamils to find their life partners."}</T></p>
          <p><T>{"We recognize that modern matrimony requires bridging the gap between traditional family values and the realities of a global diaspora. Our platform is meticulously designed to foster genuine connections while upholding the highest standards of privacy and security."}</T></p>
          <h2 className="text-2xl font-serif font-bold text-[var(--color-primary)] mt-12 mb-4"><T>{"Our Commitment to Authenticity"}</T></h2>
          <p><T>{"Unlike generic dating apps or broad matchmaking sites, Iruvar is exclusively a matrimonial service. Every profile on our platform undergoes a manual verification process by our administrative staff before becoming visible to other members."}</T></p>
          <p><T>{"This commitment ensures that our community remains a safe space for serious individuals and families looking to build a connection for a lifetime."}</T></p>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
