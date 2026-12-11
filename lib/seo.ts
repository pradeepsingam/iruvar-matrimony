import type { Metadata } from "next";

export const SITE_URL = "https://iruvar.lk";
export const SITE_DESCRIPTION = "Meet Sri Lankan Tamils in Sri Lanka and overseas. Register with Iruvar, verify your profile, and find a life partner with support from our team.";

const shareImage = {
  url: `${SITE_URL}/iruvar-logo-horizontal.png`,
  width: 450,
  height: 150,
  alt: "Iruvar — Tamil matrimony for Sri Lankans worldwide",
};

/** Each public page owns its canonical and sharing details. */
export function publicPageMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, SITE_URL).href;
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${title} | Iruvar`,
      description,
      url,
      siteName: "Iruvar",
      locale: "en_LK",
      type: "website",
      images: [shareImage],
    },
    twitter: {
      card: "summary",
      title: `${title} | Iruvar`,
      description,
      images: [shareImage.url],
    },
  };
}

export const privatePageMetadata: Metadata = {
  robots: { index: false, follow: false },
};

export const websiteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Iruvar",
      alternateName: "இருவர்",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/iruvar-logo-horizontal.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Iruvar",
      alternateName: "இருவர்",
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["en", "ta"],
    },
  ],
};
