import type { Metadata } from "next";
import { SITE_URL, SITE_DESCRIPTION, publicPageMetadata } from "@/lib/seo";
import Script from "next/script";
import { Fraunces, Lato } from "next/font/google";
import "./globals.css";
import { cookies } from "next/headers";
import { getLocale, LANGUAGE_COOKIE } from "@/lib/i18n";
import { LanguageProvider } from "@/components/i18n/language-provider";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | Iruvar",
    default: "Sri Lankan Tamil Matrimony | Iruvar",
  },
  description: SITE_DESCRIPTION,
  openGraph: publicPageMetadata("/", "Sri Lankan Tamil Matrimony", SITE_DESCRIPTION).openGraph,
  twitter: publicPageMetadata("/", "Sri Lankan Tamil Matrimony", SITE_DESCRIPTION).twitter,
  icons: { icon: "/iruvar-logo-horizontal.png" },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = getLocale((await cookies()).get(LANGUAGE_COOKIE)?.value);
  return (
    <html lang={locale}>
      <Script id="google-tag-manager-init" strategy="beforeInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <body
        className={`${fraunces.variable} ${lato.variable} font-sans antialiased`}
      >
        <LanguageProvider initialLocale={locale}>{children}</LanguageProvider>
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PS7LVFFR"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
