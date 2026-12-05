// src/features/shipping/hooks/useShippingRateOptions.ts
import { useEffect, useMemo, useRef, useState } from "react";

import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";

import type { City } from "@/features/city/model/types/city.types";
import type { TranslatedText } from "@/shared/types/types";

import cityService from "@/features/city/api/city.service";
import { useCountryOptions } from "@/features/country/hooks/useCountryOptions";
import { useShippingOptionsAll } from "./useShippingOptionsAll";

export function useShippingRateOptions(
  initialCountryId?: number | string | null,
) {
  const { lang } = useLang();

  // شركات الشحن
  const {
    courierOptions,
    isCouriersLoading
  } = useShippingOptionsAll();


  const {
    countryOptions,
    isCountriesLoading
  } = useCountryOptions();

  // المدن
  const [cities, setCities] = useState<City<TranslatedText>[]>([]);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);

  const [selectedCountryId, setSelectedCountryId] = useState<
    number | string | null
  >(initialCountryId ?? null);

  const requestIdRef = useRef(0);


  useEffect(() => {
    if (selectedCountryId == null) return;

    const requestId = ++requestIdRef.current;
    let isCancelled = false;

    const fetchCities = async () => {
      setIsCitiesLoading(true);

      try {
        const response = await cityService.getByCountryList(selectedCountryId);

        if (isCancelled || requestId !== requestIdRef.current) return;

        setCities(response.data || []);
      } catch (error) {
        if (isCancelled || requestId !== requestIdRef.current) return;

        console.error("Failed to fetch cities by country:", error);
        setCities([]);
      } finally {
        if (!isCancelled && requestId === requestIdRef.current) {
          setIsCitiesLoading(false);
        }
      }
    };

    void fetchCities();

    return () => {
      isCancelled = true;
    };
  }, [selectedCountryId]);

  // تغيير الدولة
  const handleCountryChange = (countryId: number | string) => {
    setCities([]);
    setSelectedCountryId(countryId);
  };

  // خيارات المدن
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
    isCitiesLoading,
    selectedCountryId,
    handleCountryChange,
  };
}