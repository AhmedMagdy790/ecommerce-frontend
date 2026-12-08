
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { locationService } from "@/services/locationService";
import { useCountryOptions } from "@/features/country/hooks/useCountryOptions";

import type { City } from "@/features/city/model/types/city.types";
import type { Option } from "@/shared/components/CustomSelect";

export function useLocations(countryId?: number) {
  const {
    countryOptions,
    isCountriesLoading: loadingCountries,
    error: countriesError,
  } = useCountryOptions();

  const {
    data: cities = [],
    isLoading: loadingCities,
    error: citiesQueryError,
  } = useQuery<City<string>[]>({
    queryKey: ["cities", countryId],
    queryFn: () => locationService.getCities(countryId!),
    enabled: countryId !== undefined,
    staleTime: 24 * 60 * 60 * 1000,
  });

  const cityOptions = useMemo<Option[]>(
    () =>
      cities.map((city) => ({
        label: city.name,
        value: city.id,
      })),
    [cities],
  );

  return {
    countryOptions,
    cities,
    cityOptions,
    loadingCountries,
    loadingCities: countryId !== undefined && loadingCities,
    countriesError,
    citiesError: citiesQueryError
      ? citiesQueryError instanceof Error
        ? citiesQueryError.message
        : "Failed to load cities"
      : null,
  };
}
