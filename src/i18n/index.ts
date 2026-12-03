import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import { ACTIVE_UI_STRINGS } from "@/locales/languages";
import {
  DEFAULT_LANGUAGE_CODE,
  SUPPORTED_LANGUAGE_CODES,
  type SupportedLanguageCode,
} from "@/locales/supportedLanguages";

if (!ACTIVE_UI_STRINGS[DEFAULT_LANGUAGE_CODE]) {
  throw new Error(
    `Default language "${DEFAULT_LANGUAGE_CODE}" is not supported.`,
  );
}

const supportedLanguages = [...SUPPORTED_LANGUAGE_CODES];
const normalizeLanguage = (
  lng?: string,
): SupportedLanguageCode | undefined => {
  if (!lng) return undefined;

  const baseLanguage = lng.split("-")[0].toLowerCase();
  return SUPPORTED_LANGUAGE_CODES.find(
    (language) => language === baseLanguage,
  );
};

const savedLanguage =
  localStorage.getItem("language") ??
  localStorage.getItem("app_lang") ??
  undefined;

const initialLanguage =
  normalizeLanguage(savedLanguage) ?? DEFAULT_LANGUAGE_CODE;

const namespaces = Object.keys(
  ACTIVE_UI_STRINGS[DEFAULT_LANGUAGE_CODE] || {},
).filter((namespace) => namespace !== "_config");

const getLanguageDirection = (
  lng: SupportedLanguageCode,
): "ltr" | "rtl" => {
  return ACTIVE_UI_STRINGS[lng]?._config?.dir ?? "ltr";
};

i18n.use(initReactI18next).init({
  resources: ACTIVE_UI_STRINGS,
  lng: initialLanguage,
  fallbackLng: DEFAULT_LANGUAGE_CODE,
  supportedLngs: supportedLanguages,
  defaultNS: "common",
  ns: namespaces,
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (lng) => {
  const normalizedLanguage =
    normalizeLanguage(lng) ?? DEFAULT_LANGUAGE_CODE;
  const direction = getLanguageDirection(normalizedLanguage);

  localStorage.setItem("language", normalizedLanguage);
  localStorage.setItem("app_lang", normalizedLanguage);
  localStorage.setItem("direction", direction);

  document.documentElement.lang = normalizedLanguage;
  document.documentElement.dir = direction;
});

const initialDirection = getLanguageDirection(initialLanguage);

document.documentElement.lang = initialLanguage;
document.documentElement.dir = initialDirection;

export default i18n;