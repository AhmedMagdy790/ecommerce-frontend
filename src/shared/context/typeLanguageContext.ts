// src/context/typeLanguageContext.ts
import type { UI_STRINGS } from "@/locales/languages";
import { DEFAULT_LANGUAGE_CODE } from "@/locales/supportedLanguages";

export type Language = string;

// Keep these generic so they don't depend on specific UI_STRINGS
type Join<K, P> = K extends string | number ?
    P extends string | number ?
    `${K}${"" extends P ? "" : "."}${P}`
    : never : never;

export type Paths<T> = T extends object ?
    { [K in keyof T]-?: K extends string | number ?
        `${K}` | Join<K, Paths<T[K]>>
        : never
    }[keyof T] : "";

type TranslationPaths = Paths<typeof UI_STRINGS[typeof DEFAULT_LANGUAGE_CODE]>;

// Updated Interface including 'translate'
export interface LanguageContextType {
  lang: Language;
  t: (path: TranslationPaths) => string;
  translate: (value?: Record<string, string> | { ar?: string; en?: string }) => string;
  changeLanguage: (newLang: Language) => void;
  dir: "rtl" | "ltr"; // أضفنا الاتجاه أيضاً لتستفيد منه في الـ Context إذا احتجته
}