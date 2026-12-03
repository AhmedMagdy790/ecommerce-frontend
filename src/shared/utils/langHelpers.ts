// src/shared/utils/langHelpers.ts
import { SUPPORTED_LANGUAGE_CODES } from "@/locales/supportedLanguages";
import type { TranslatedText } from "@/shared/types/types";


export function getEmptyTranslatedObject(): TranslatedText {
  return SUPPORTED_LANGUAGE_CODES.reduce((acc, key) => {
    acc[key] = "";
    return acc;
  }, {} as Record<string, string>) as TranslatedText;
}

export const langKeys: string[] = [...SUPPORTED_LANGUAGE_CODES];