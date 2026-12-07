import type { Metadata } from "next";
import Script from "next/script";
import { Fraunces, Lato } from "next/font/google";
import "./globals.css";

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
  title: {
    template: "%s | Iruvar",
    default: "Iruvar | Premium Sri Lankan Tamil Matrimony"
  },
  description: "Find a connection built for a lifetime. A trusted, premium Sri Lankan Tamil matrimony platform connecting genuine profiles locally and across the global diaspora.",
  openGraph: {
    title: "Iruvar - Sri Lankan Tamil Matrimony",
    description: "Find a connection built for a lifetime. Premium Sri Lankan Tamil matrimonial profiles.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    siteName: "Iruvar",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/iruvar-logo-horizontal.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <Script id="google-tag-manager-init" strategy="beforeInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
      <body
        className={`${fraunces.variable} ${lato.variable} font-sans antialiased`}
      >
        {children}
        <Script
          id="google-tag-manager"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PS7LVFFR"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
