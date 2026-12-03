
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";

import {
  UI_STRINGS,
  type TranslationSchema,
} from "@/locales/languages";
import { DEFAULT_LANGUAGE_CODE } from "@/locales/supportedLanguages";
import { langKeys } from "@/shared/utils/langHelpers";
import {
  type Language,
  type Paths,
} from "./typeLanguageContext";
import i18n from "@/i18n";
import { useLanguageStore } from "@/features/language/store/useLanguageStore";

type TranslationPaths = Paths<TranslationSchema>;

export interface LanguageContextType {
  lang: Language;
  dir: "ltr" | "rtl";
  isRTL: boolean;
  isChangingLanguage: boolean;
  t: (path: TranslationPaths) => string;
  translate: (value?: Record<string, string | undefined>) => string;
  changeLanguage: (newLang: Language) => Promise<void>;
}

const LanguageContext =
  createContext<LanguageContextType | undefined>(undefined);

const getNestedValue = (obj: any, path: string): string => {
  return path
    .split(".")
    .reduce((prev, curr) => (prev ? prev[curr] : undefined), obj);
};

const getInitialLanguage = (): Language => {
  const currentLanguage =
    i18n.resolvedLanguage ?? i18n.language;
  const baseLanguage = currentLanguage?.split("-")[0];

  if (langKeys.includes(baseLanguage as Language)) {
    return baseLanguage as Language;
  }

  const savedLanguage =
    localStorage.getItem("language") ??
    localStorage.getItem("app_lang");
  const savedBaseLanguage = savedLanguage?.split("-")[0];

  if (langKeys.includes(savedBaseLanguage as Language)) {
    return savedBaseLanguage as Language;
  }

  return DEFAULT_LANGUAGE_CODE as Language;
};

export const LanguageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [isChangingLanguage, setIsChangingLanguage] = useState(false);

  // يمنع بدء أكثر من عملية تغيير لغة في نفس الوقت.
  const isChangingRef = useRef(false);

  const langObj = UI_STRINGS[lang];
  const rawDir = langObj?._config?.dir;

  const dir: "ltr" | "rtl" =
    rawDir === "rtl" ? "rtl" : "ltr";

  const isRTL = dir === "rtl";

  useEffect(() => {
      const handleLanguageChanged = (lng: string) => {
        const baseLanguage = lng?.split("-")[0];

        if (langKeys.includes(baseLanguage as Language)) {
          setLang(baseLanguage as Language);
        }
      };

      i18n.on("languageChanged", handleLanguageChanged);

      return () => {
        i18n.off("languageChanged", handleLanguageChanged);
      };
    }, []);

    useEffect(() => {
      document.documentElement.dir = dir;
      document.documentElement.lang = lang;
      document.body.classList.toggle("is-rtl", isRTL);
      useLanguageStore.getState().setCurrentLangCode(lang);
    }, [lang, dir, isRTL]);

    const changeLanguage = useCallback(
      async (newLang: Language): Promise<void> => {
        if (
          !langKeys.includes(newLang) ||
          isChangingRef.current
        ) {
          return;
        }

        isChangingRef.current = true;
        setIsChangingLanguage(true);

        try {
          setLang(newLang);
          localStorage.setItem("language", newLang);
          localStorage.setItem("app_lang", newLang);
          await i18n.changeLanguage(newLang);
        } catch (error) {
          const activeLanguage =
            i18n.resolvedLanguage?.split("-")[0] ??
            i18n.language?.split("-")[0];

          if (langKeys.includes(activeLanguage as Language)) {
            setLang(activeLanguage as Language);
          }

          console.error("Failed to change language:", error);
          throw error;
        } finally {
          setIsChangingLanguage(false);
          isChangingRef.current = false;
        }
      },
    [lang],
  );

  const t = useCallback(
    (path: TranslationPaths): string => {
      const value = getNestedValue(UI_STRINGS[lang], path as string);

      if (!value && process.env.NODE_ENV === "development") {
        console.warn(
          `Translation missing for key: ${path} in ${lang}`,
        );
      }

      return (
        value ||
        getNestedValue(
          UI_STRINGS[DEFAULT_LANGUAGE_CODE],
          path as string,
        ) ||
        path
      );
    },
    [lang],
  );

  const translate = useCallback(
    (value?: Record<string, string | undefined>): string => {
      if (!value) return "";

      return (
        value[lang] ||
        value[DEFAULT_LANGUAGE_CODE] ||
        Object.values(value)[0] ||
        ""
      );
    },
    [lang],
  );

  const value = useMemo(
    () => ({
      lang,
      dir,
      t,
      translate,
      changeLanguage,
      isRTL,
      isChangingLanguage,
    }),
    [
      lang,
      dir,
      t,
      translate,
      changeLanguage,
      isRTL,
      isChangingLanguage,
    ],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLang must be used within LanguageProvider",
    );
  }

  return context;
};
