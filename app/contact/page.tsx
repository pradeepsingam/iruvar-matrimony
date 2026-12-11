import { publicPageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import { PublicHeader } from "@/components/public/header"
import { PublicFooter } from "@/components/public/footer"
import { getSiteSettings } from "@/lib/settings"

export const metadata = publicPageMetadata("/contact", "Contact Iruvar", "Contact Iruvar for help with registration, email verification, your matrimony profile, or arranging contact with a potential match.");

export default async function ContactPage() {
  const settings = await getSiteSettings()

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <PublicHeader />
      <main className="pt-36 pb-24 px-6 lg:px-12 max-w-4xl mx-auto space-y-8">
        <h1 className="text-4xl lg:text-5xl font-serif font-extrabold text-[var(--color-primary)] mb-8"><T>{"Contact Us"}</T></h1>
        <div className="prose prose-lg text-[var(--color-primary-text)] max-w-none bg-white p-8 border border-[var(--color-border)] rounded-sm">
          <p><T>{"Our dedicated support team is available to assist you with registration, profile verification, and platform inquiries."}</T></p>
          <div className="mt-8 space-y-4">
            <p><strong><T>{"Email:"}</T></strong> <a href={`mailto:${settings.support_email}`}>{settings.support_email}</a></p>
            {settings.support_phone && <p><strong><T>{"Phone:"}</T></strong> {settings.support_phone}</p>}
            {settings.whatsapp_number && (
              <p>
                <strong>WhatsApp:</strong>{" "}
                <a href={`https://wa.me/${settings.whatsapp_number.replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer">
                  {settings.whatsapp_number}
                </a>
              </p>
            )}
            {settings.office_hours && <p><strong><T>{"Office Hours:"}</T></strong> {settings.office_hours}</p>}
            {settings.office_address && <p className="whitespace-pre-line"><strong><T>{"Address:"}</T></strong> {settings.office_address}</p>}
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
