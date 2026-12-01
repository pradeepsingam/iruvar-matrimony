import type { Metadata } from "next";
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
      <body
        className={`${fraunces.variable} ${lato.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
