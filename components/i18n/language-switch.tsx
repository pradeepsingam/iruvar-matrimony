"use client";

import { useTranslation } from "./language-provider";

export function LanguageSwitch() {
  const { locale, setLocale } = useTranslation();
  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "en" ? "ta" : "en")}
      aria-label={locale === "en" ? "Switch to Tamil" : "Switch to English"}
      lang={locale === "en" ? "ta" : "en"}
      className="language-switch"
    >
      {locale === "en" ? "தமிழ்" : "English"}
    </button>
  );
}
