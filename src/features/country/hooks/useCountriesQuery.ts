import { useQuery } from "@tanstack/react-query";
import { locationService } from "@/services/locationService";
import type { CountryOption } from "../model/types/country.types";

export const COUNTRIES_QUERY_KEY = ["countries"];

export const COUNTRIES_STALE_TIME = 24 * 60 * 60 * 1000;

export function useCountriesQuery() {
  return useQuery<CountryOption[]>({
    queryKey: COUNTRIES_QUERY_KEY,
    queryFn: () => locationService.getCountries(),
    staleTime: COUNTRIES_STALE_TIME,
  });
}