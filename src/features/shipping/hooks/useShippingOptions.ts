import { useQuery } from "@tanstack/react-query";

import { shippingService } from "@/services/shippingService";

import type {
  ShippingCalculationRequest,
  ShippingOption,
} from "@/shared/utils/shipping";

interface UseShippingOptionsParams {
  cityId: number | string | null;
  items: ShippingCalculationRequest["items"];
  enabled?: boolean;
}

export function useShippingOptions({
  cityId,
  items,
  enabled = true,
}: UseShippingOptionsParams) {
  const query = useQuery<ShippingOption[]>({
    queryKey: ["shipping", "options", cityId, items],

    queryFn: () => {
      if (cityId == null) {
        throw new Error("City ID is required");
      }

      return shippingService.getShippingOptions({
        city_id: Number(cityId),
        items,
      });
    },

    enabled: enabled && cityId != null && items.length > 0,

    staleTime: 5 * 60 * 1000,
  });

  return {
    shippingOptions: query.data ?? [],
    isShippingOptionsLoading: query.isLoading,
    isShippingOptionsFetching: query.isFetching,
    shippingOptionsError: query.error,
    refetchShippingOptions: query.refetch,
  };
}