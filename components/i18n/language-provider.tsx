"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { LANGUAGE_COOKIE, translate, type Locale } from "@/lib/i18n";

const LanguageContext = createContext<{
  locale: Locale;
  setLocale: (locale: Locale) => void;
}>({ locale: "en", setLocale: () => {} });

export function LanguageProvider({ children, initialLocale }: {
  children: React.ReactNode;
  initialLocale: Locale;
}) {
  const [locale, updateLocale] = useState(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(next: Locale) {
    document.cookie = `${LANGUAGE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
    updateLocale(next);
  }

  return <LanguageContext.Provider value={{ locale, setLocale }}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  return { ...context, t: (text?: string, values?: Record<string, string | number>) => translate(context.locale, text, values) };
}

/** A text-only boundary lets server-rendered pages switch without reloading forms. */
export function T({ children }: { children: string }) {
  const { t } = useTranslation();
  return t(children);
}
