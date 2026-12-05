import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { useLang } from "@/shared/context/LanguageContext";
import { getLocalizedName } from "@/shared/utils/localizeName";

import shippingCourierServices from "../api/shipping-courier.service";

export function useShippingOptionsAll() {
  const { lang } = useLang();

  const {
    data: couriers = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useQuery({
    queryKey: ["shipping", "couriers", "options"],
    queryFn: async () => {
      const response = await shippingCourierServices.options();
      return response.data.couriers;
    },
    staleTime: 24 * 60 * 60 * 1000,
  });

  const courierOptions = useMemo(
    () =>
      couriers.map((courier) => ({
        label: getLocalizedName(courier.name, lang),
        value: courier.id,
      })),
    [couriers, lang],
  );


  return {
    courierOptions,
    isCouriersLoading: isLoading,
    isCouriersFetching: isFetching,
    couriersError: error,
    refreshCouriers: refetch,
  };
}