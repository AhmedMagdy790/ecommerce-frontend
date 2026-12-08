import { useMemo } from "react";

import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";

import type { Option } from "@/shared/components/CustomSelect";
import { useCountriesQuery } from "./useCountriesQuery";

export function useCountryOptions() {
  const { lang } = useLang();

  const {
    data: countries = [],
    isLoading: isCountriesLoading,
    error,
    refetch,
  } = useCountriesQuery();

  const countryOptions = useMemo<Option[]>(
    () =>
      countries.map((country) => ({
        label: getLocalizedName(country.name, lang),
        value: country.id,
      })),
    [countries, lang],
  );

  return {
    countryOptions,
    isCountriesLoading,
    error: error ? "تعذر تحميل الدول." : null,
    refreshCountries: refetch,
  };
}