import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";
import { locationService } from "@/services/locationService";

import type { CountryOption } from "../model/types/country.types";
import type { Option } from "@/shared/components/CustomSelect";

export function useCountryOptions() {
  const { lang } = useLang();

  const {
    data: countries = [],
    isLoading: isCountriesLoading,
    error,
    refetch,
  } = useQuery<CountryOption[]>({
    queryKey: ["countries"],
    queryFn: () => locationService.getCountries(),
    staleTime: 24 * 60 * 60 * 1000,
  });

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
