import { privatePageMetadata } from "@/lib/seo";

import { T } from "@/components/i18n/language-provider";
import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/language-switch";

export const metadata = privatePageMetadata;

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isConnected = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-[var(--color-surface)] p-8 border border-[var(--color-border)] rounded-lg shadow-sm">
        <div className="flex justify-end"><LanguageSwitch /></div>
        <Link href="/" className="block mx-auto w-48">
          <img src="/iruvar-logo-horizontal.png" alt="Iruvar Matrimony" width="450" height="150" className="w-full h-auto" />
        </Link>
        {!isConnected && <p role="status" className="text-center text-sm text-[var(--color-primary)]"><T>{"Iruvar is coming soon. Member access and registration will open shortly."}</T></p>}
        <fieldset disabled={!isConnected} className="min-w-0 space-y-8 disabled:opacity-60">
          {children}
        </fieldset>
      </div>
    </div>
  );
}
