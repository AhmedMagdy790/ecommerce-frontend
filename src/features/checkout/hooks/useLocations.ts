import { useState, useEffect, useMemo } from "react";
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

  const [prevCountryId, setPrevCountryId] = useState(countryId);
  const [cities, setCities] = useState<City<string>[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  if (countryId !== prevCountryId) {
    setPrevCountryId(countryId);
    setCities([]);
    setCitiesError(null);
    setLoadingCities(false);
  }

  useEffect(() => {
    if (!countryId) return;

    let isMounted = true;

    async function fetchCities() {
      try {
        setLoadingCities(true);
        setCitiesError(null);

        const data = await locationService.getCities(countryId);

        if (isMounted) {
          setCities(data);
        }
      } catch (err) {
        if (isMounted) {
          setCitiesError(
            err instanceof Error ? err.message : "Failed to load cities",
          );
          setCities([]);
        }
      } finally {
        if (isMounted) {
          setLoadingCities(false);
        }
      }
    }

    fetchCities();

    return () => {
      isMounted = false;
    };
  }, [countryId]);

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
    cities: countryId ? cities : [],
    cityOptions,
    loadingCountries,
    loadingCities: countryId ? loadingCities : false,
    countriesError,
    citiesError: countryId ? citiesError : null,
  };
}