// src/features/shipping/hooks/useShippingRateOptions.ts
import { useEffect, useMemo, useRef, useState } from "react";

import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";

import type { City } from "@/features/city/model/types/city.types";
import type { TranslatedText } from "@/shared/types/types";

import cityService from "@/features/city/api/city.service";
import { useCountryOptions } from "@/features/country/hooks/useCountryOptions";
import { useShippingOptionsAll } from "./useShippingOptionsAll";

type CountryKey = number | string | null;

interface CityFetchState {
  countryId: CountryKey;
  cities: City<TranslatedText>[];
  status: "idle" | "loading" | "done";
}

function normalizeCountryId(value?: CountryKey): CountryKey {
  if (value === "" || value === undefined || value === null) return null;
  return value;
}

export function useShippingRateOptions(countryId?: CountryKey) {
  const { lang } = useLang();

  const { courierOptions, isCouriersLoading } = useShippingOptionsAll();
  const { countryOptions, isCountriesLoading } = useCountryOptions();

  const normalizedPropCountryId = normalizeCountryId(countryId);
  const prevPropCountryIdRef = useRef<CountryKey>(normalizedPropCountryId);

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

  const [cityState, setCityState] = useState<CityFetchState>({
    countryId: null,
    cities: [],
    status: "idle",
  });

  const requestIdRef = useRef(0);

  useEffect(() => {
    prevPropCountryIdRef.current = normalizedPropCountryId;
  }, [normalizedPropCountryId]);

  useEffect(() => {
    if (activeCountryId == null) return;

    const requestId = ++requestIdRef.current;
    let isCancelled = false;

    cityService
      .getByCountryList(activeCountryId)
      .then((response) => {
        if (isCancelled || requestId !== requestIdRef.current) return;
        setCityState({
          countryId: activeCountryId,
          cities: response.data ?? [],
          status: "done",
        });
      })
      .catch((error) => {
        if (isCancelled || requestId !== requestIdRef.current) return;
        console.error("Failed to fetch cities by country:", error);
        setCityState({
          countryId: activeCountryId,
          cities: [],
          status: "done",
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [activeCountryId]);

  const handleCountryChange = (nextCountryId: number | string) => {
    const normalizedNext = normalizeCountryId(nextCountryId);
    setCountryOverride({
      baseCountryId: normalizedPropCountryId,
      value: normalizedNext,
    });
  };

  const isCurrentCountryFetched =
    activeCountryId != null &&
    cityState.countryId === activeCountryId &&
    cityState.status === "done";

  const isCitiesLoading = activeCountryId != null && !isCurrentCountryFetched;

  const cityOptions = useMemo(() => {
    const sourceCities = isCurrentCountryFetched ? cityState.cities : [];
    return sourceCities.map((city) => ({
      label: getLocalizedName(city.name, lang),
      value: city.id,
    }));
  }, [isCurrentCountryFetched, cityState.cities, lang]);

  return {
    courierOptions,
    countryOptions,
    cityOptions,
    isCouriersLoading,
    isCountriesLoading,
    isCitiesLoading,
    selectedCountryId: activeCountryId,
    handleCountryChange,
  };
}