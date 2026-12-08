import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import type { CountryOption } from "@/features/country/model/types/country.types";
import { locationService } from "@/services/locationService";

interface RegionContextType {
  selectedCountry: CountryOption | null;
  countries: CountryOption[];
  currency: string;
  isLoading: boolean;
  changeCountry: (country: CountryOption) => void;
}

const RegionContext = createContext<RegionContextType | undefined>(undefined);

const STORAGE_KEY_CODE = "app_selected_country_code";
const STORAGE_KEY_COUNTRIES = "app_cached_countries";

let countriesRequestPromise: Promise<CountryOption[]> | null = null;

function fetchCountriesOnce(): Promise<CountryOption[]> {
  if (!countriesRequestPromise) {
    countriesRequestPromise = locationService.getCountries().finally(() => {
      countriesRequestPromise = null;
    });
  }
  return countriesRequestPromise;
}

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
    const matched = list.find((c) => normalizeCode(c.code) === target);
    if (matched) return matched;
  }

  return (
    list.find((c) => normalizeCode(c.code) === normalizeCode(fallbackCode)) ||
    list[0]
  );
}

function readCachedCountries(): CountryOption[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_COUNTRIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const RegionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initRegion() {
      const savedCode = localStorage.getItem(STORAGE_KEY_CODE);
      const cached = readCachedCountries();

      if (cached.length > 0 && isMounted) {
        setCountries(cached);
        setSelectedCountry(pickCountry(cached, savedCode));
        setIsLoading(false);
      }

      try {
        const freshCountries = await fetchCountriesOnce();
        if (!isMounted || !freshCountries?.length) return;

        const isSameAsCached =
          cached.length === freshCountries.length &&
          JSON.stringify(cached) === JSON.stringify(freshCountries);

        if (!isSameAsCached) {
          setCountries(freshCountries);
          try {
            localStorage.setItem(STORAGE_KEY_COUNTRIES, JSON.stringify(freshCountries));
          } catch {
            // تجاهل أخطاء التخزين
          }
        }

        setSelectedCountry((prev) => {
          const codeToUse = prev?.code || localStorage.getItem(STORAGE_KEY_CODE);
          return pickCountry(freshCountries, codeToUse);
        });
      } catch (error) {
        console.error("Failed to load region settings:", error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void initRegion();

    return () => {
      isMounted = false;
    };
  }, []);

  const changeCountry = useCallback((country: CountryOption) => {
    setSelectedCountry(country);
    try {
      localStorage.setItem(STORAGE_KEY_CODE, country.code);
    } catch {
      // تجاهل أخطاء التخزين
    }
  }, []);

  const currency = selectedCountry?.currency || "EGP";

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

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
};

export const useRegion = () => {
  const context = useContext(RegionContext);
  if (!context) {
    throw new Error("useRegion must be used within a RegionProvider");
  }
  return context;
};