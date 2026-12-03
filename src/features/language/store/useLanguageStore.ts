import { create } from "zustand";
import { persist } from "zustand/middleware";
import { UI_STRINGS } from "@/locales/languages";
import {
  DEFAULT_LANGUAGE_CODE,
  SUPPORTED_LANGUAGE_CODES,
} from "@/locales/supportedLanguages";

// ==========================================
// Types
// ==========================================

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  isDefault: boolean;
  isActive: boolean;
  dir: "rtl" | "ltr";
}

interface LanguageState {
  languages: Language[];
  activeLanguages: Language[];
  currentLangCode: string;

  setCurrentLangCode: (code: string) => void;
  setLanguages: (languages: Language[]) => void;
  setLanguageActive: (code: string, isActive: boolean) => void;
  setDefaultLanguage: (code: string) => void;

  getCurrentLangObj: () => Language | undefined;
  getCurrentLangName: () => string;
}

// ==========================================
// Configuration
// ==========================================

const createLanguages = (): Language[] =>
  SUPPORTED_LANGUAGE_CODES.map((code) => {
    const resources = UI_STRINGS[code];

    return {
      code,
      name: resources._config.name,
      nativeName: resources._config.nativeName,
      dir: resources._config.dir,
      isDefault: code === DEFAULT_LANGUAGE_CODE,
      isActive: true,
    };
  });

const initialLanguages = createLanguages();

const getFallbackLanguage = (languages: Language[]) =>
  languages.find((language) => language.isDefault && language.isActive) ??
  languages.find((language) => language.code === DEFAULT_LANGUAGE_CODE && language.isActive) ??
  languages.find((language) => language.isActive);

// ==========================================
// Store
// ==========================================

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      languages: initialLanguages,

      activeLanguages: initialLanguages.filter(
        (language) => language.isActive
      ),

      currentLangCode: DEFAULT_LANGUAGE_CODE,

      // --------------------------------------
      // Current Language
      // --------------------------------------

      setCurrentLangCode: (code) => {
        const language = get().activeLanguages.find(
          (item) => item.code === code
        );

        if (!language) return;

        set({ currentLangCode: code });
      },

      // --------------------------------------
      // Update Languages
      // --------------------------------------

      setLanguages: (languages) => {
        const activeLanguages = languages.filter(
          (language) => language.isActive
        );

        // لا نسمح بتعطيل جميع اللغات
        if (activeLanguages.length === 0) return;

        const fallback = getFallbackLanguage(languages);
        const currentCode = get().currentLangCode;

        const currentLangCode = activeLanguages.some(
          (language) => language.code === currentCode
        )
          ? currentCode
          : fallback?.code ?? activeLanguages[0].code;

        const defaultCode =
          languages.find((language) => language.isDefault)?.code ??
          fallback?.code;

        const normalizedLanguages = languages.map((language) => ({
          ...language,
          isDefault: language.code === defaultCode,
        }));

        set({
          languages: normalizedLanguages,
          activeLanguages: normalizedLanguages.filter(
            (language) => language.isActive
          ),
          currentLangCode,
        });
      },

      // --------------------------------------
      // Toggle Language
      // --------------------------------------

      setLanguageActive: (code, isActive) => {
        const languages = get().languages.map((language) =>
          language.code === code
            ? { ...language, isActive }
            : language
        );

        get().setLanguages(languages);
      },

      // --------------------------------------
      // Default Language
      // --------------------------------------

      setDefaultLanguage: (code) => {
        const target = get().activeLanguages.find(
          (language) => language.code === code
        );

        if (!target) return;

        const languages = get().languages.map((language) => ({
          ...language,
          isDefault: language.code === code,
        }));

        get().setLanguages(languages);
      },

      // --------------------------------------
      // Getters
      // --------------------------------------

      getCurrentLangObj: () => {
        const { activeLanguages, currentLangCode } = get();

        return activeLanguages.find(
          (language) => language.code === currentLangCode
        );
      },

      getCurrentLangName: () => {
        const language = get().getCurrentLangObj();

        return language?.nativeName ?? DEFAULT_LANGUAGE_CODE.toUpperCase();
      },
    }),

    // ========================================
    // Persistence
    // ========================================

    {
      name: "app-language-storage",

      partialize: (state) => ({
        currentLangCode: state.currentLangCode,
      }),

      merge: (persistedState, currentState) => {
        const persistedCode = (
          persistedState as Partial<LanguageState> | undefined
        )?.currentLangCode;

        const isValidLanguage = currentState.activeLanguages.some(
          (language) => language.code === persistedCode
        );

        return {
          ...currentState,
          currentLangCode: isValidLanguage
            ? persistedCode!
            : DEFAULT_LANGUAGE_CODE,
        };
      },
    }
  )
);