
import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";

import type { CountryOption } from "@/features/country/model/types/country.types";
import { useCountriesQuery } from "@/features/country/hooks/useCountriesQuery";

interface RegionContextType {
  selectedCountry: CountryOption | null;
  countries: CountryOption[];
  currency: string;
  isLoading: boolean;
  changeCountry: (country: CountryOption) => void;
}

const RegionContext = createContext<RegionContextType | undefined>(undefined);

const STORAGE_KEY_CODE = "app_selected_country_code";

function normalizeCode(code: string | null | undefined): string {
  return (code ?? "").trim().toUpperCase();
}

function pickCountry(
  list: CountryOption[],
  savedCode: string | null,
  fallbackCode = "EG"
): CountryOption | null {
  if (!list.length) return null;

  const target = normalizeCode(savedCode);

  if (target) {
    const matched = list.find(
      (country) => normalizeCode(country.code) === target
    );

    if (matched) return matched;
  }

  return (
    list.find(
      (country) => normalizeCode(country.code) === fallbackCode
    ) ?? list[0]
  );
}

export const RegionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    data: countries = [],
    isLoading,
  } = useCountriesQuery();

  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(
    () => {
      try {
        return localStorage.getItem(STORAGE_KEY_CODE);
      } catch {
        return null;
      }
    }
  );

  const selectedCountry = useMemo(
    () => pickCountry(countries, selectedCountryCode),
    [countries, selectedCountryCode]
  );

  const changeCountry = useCallback((country: CountryOption) => {
    setSelectedCountryCode(country.code);

    try {
      localStorage.setItem(STORAGE_KEY_CODE, country.code);
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, []);

  const currency = selectedCountry?.currency ?? "EGP";

  const value = useMemo(
    () => ({
      selectedCountry,
      countries,
      currency,
      isLoading,
      changeCountry,
    }),
    [selectedCountry, countries, currency, isLoading, changeCountry]
  );

  return (
    <RegionContext.Provider value={value}>
      {children}
    </RegionContext.Provider>
  );
};

export const useRegion = () => {
  const context = useContext(RegionContext);

  if (!context) {
    throw new Error("useRegion must be used within a RegionProvider");
  }

  return context;
};