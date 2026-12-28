// src/features/shipping/hooks/useShippingRateOptions.ts
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";

import type { City } from "@/features/city/model/types/city.types";
import type { TranslatedText } from "@/shared/types/types";

import cityService from "@/features/city/api/city.service";
import { useCountryOptions } from "@/features/country/hooks/useCountryOptions";
import { useShippingOptionsAll } from "./useShippingOptionsAll";
import { normalizeEntityId, type EntityIdInput } from "@/shared/utils/id";

type CountryKey = number | null;

export function useShippingRateOptions(countryId?: EntityIdInput) {
  const { lang } = useLang();

  const { courierOptions, isCouriersLoading } = useShippingOptionsAll();
  const { countryOptions, isCountriesLoading } = useCountryOptions();

  const normalizedPropCountryId = normalizeEntityId(countryId);

  const [countryOverride, setCountryOverride] = useState<{
    baseCountryId: CountryKey;
    value: CountryKey;
  } | null>(null);

  // إذا تغيّرت الدولة القادمة من الأب، يُلغى التجاوز القديم تلقائيًا
  const effectiveOverride =
    countryOverride && countryOverride.baseCountryId === normalizedPropCountryId
      ? countryOverride.value
      : null;

  const activeCountryId: CountryKey = effectiveOverride ?? normalizedPropCountryId;

  const {
    data: cities = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery<City<TranslatedText>[]>({
    queryKey: ["cities", "options", "by-country", activeCountryId],
    enabled: activeCountryId != null,
    queryFn: async ({ signal }) => {
      const response = await cityService.getByCountryList(activeCountryId!, {
        signal,
        ttlMs: 60_000,
      });
      return response.data ?? [];
    },
    staleTime: 60 * 1000,
  });

  const handleCountryChange = (nextCountryId: EntityIdInput) => {
    const normalizedNext = normalizeEntityId(nextCountryId);
    setCountryOverride({
      baseCountryId: normalizedPropCountryId,
      value: normalizedNext,
    });
  };

  const cityOptions = useMemo(
    () =>
      cities.map((city) => ({
        label: getLocalizedName(city.name, lang),
        value: city.id,
      })),
    [cities, lang],
  );

  return {
    courierOptions,
    countryOptions,
    cityOptions,
    isCouriersLoading,
    isCountriesLoading,
    isCitiesLoading: activeCountryId != null && (isLoading || isFetching),
    citiesError: error,
    refreshCities: refetch,
    selectedCountryId: activeCountryId,
    handleCountryChange,
  };
}