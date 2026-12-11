import tamil from "./ta.json";

export type Locale = "en" | "ta";
export const LANGUAGE_COOKIE = "iruvar-language";

export function getLocale(value?: string): Locale {
  return value === "ta" ? "ta" : "en";
}

/** Translate interface copy only. Member names, messages and profile data stay intact. */
export function translate(locale: Locale, text = "", values?: Record<string, string | number>): string {
  const key = text.trim();
  const value = locale === "ta" ? (tamil as Record<string, string>)[key] : undefined;
  const translated = value ? text.replace(key, () => value) : text;
  return translated.replace(/\{(\w+)\}/g, (placeholder, name) =>
    values && Object.hasOwn(values, name) ? String(values[name]) : placeholder,
  );
}
