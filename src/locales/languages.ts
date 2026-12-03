// src/locales/languages.ts
import {
  SUPPORTED_LANGUAGE_CODES,
  type SupportedLanguageCode,
} from "./supportedLanguages";

interface LanguageConfig {
  dir: "ltr" | "rtl";
  name: string;
  nativeName: string;
}

type JsonObject = Record<string, unknown>;

interface LanguageResources extends Record<string, JsonObject | LanguageConfig> {
  _config: LanguageConfig;
}

const languageModules = import.meta.glob<JsonObject>(
  "./*/*.json",
  {
    eager: true,
    import: "default",
  },
);

const buildUIStrings = (): Record<string, LanguageResources> => {
  const result: Record<string, Record<string, JsonObject>> = {};

  for (const [path, content] of Object.entries(languageModules)) {
    const match = path.match(/^\.\/([^/]+)\/([^/]+)\.json$/);

    if (!match) continue;

    const [, lng, fileName] = match;

    if (!result[lng]) {
      result[lng] = {};
    }

    const key = fileName === "config" ? "_config" : fileName;

    result[lng][key] = content;
  }

  return result as Record<string, LanguageResources>;
};

const discoveredStrings = buildUIStrings();

export const UI_STRINGS = discoveredStrings;

export const ACTIVE_UI_STRINGS = SUPPORTED_LANGUAGE_CODES.reduce(
  (languages, code) => {
    const resources = discoveredStrings[code];

    if (!resources) {
      throw new Error(
        `Language "${code}" is enabled but has no locale resources.`,
      );
    }

    languages[code] = resources;
    return languages;
  },
  {} as Record<SupportedLanguageCode, LanguageResources>,
);

export type TranslationSchema =
  (typeof UI_STRINGS)[keyof typeof UI_STRINGS];