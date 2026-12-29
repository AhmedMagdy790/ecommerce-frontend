// src/features/shipping/hooks/useShippingRatesByCourier.ts
import { useQuery } from "@tanstack/react-query";

import shippingRateService from "../api/shipping-rate.service";

import type { PaginationMeta, SuccessApiResponse } from "@/shared/types/api.types";
import type { ShippingRate, ShippingRateFilters, ShippingRateStats } from "../model/types/rate.types";
import type { TranslatedText } from "@/shared/types/types";

export type ShippingRateListPayload = {
  items?: ShippingRate<TranslatedText>[];
  rates?: ShippingRate<TranslatedText>[];
  pagination?: PaginationMeta;
  stats?: ShippingRateStats;
};

export type ShippingRateListApiResponse =
  | SuccessApiResponse<ShippingRateListPayload>
  | ShippingRateListPayload;

interface UseShippingRatesByCourierParams {
  courierId: number | string | null | undefined;
  filters?: Omit<ShippingRateFilters, "shipping_courier_id">;
  enabled?: boolean;
}

export function useShippingRatesByCourier({
  courierId,
  filters,
  enabled = true,
}: UseShippingRatesByCourierParams) {
  const normalizedCourierId =
    courierId != null && courierId !== "" ? String(courierId) : null;

  const query = useQuery<ShippingRateListPayload>({
    queryKey: ["shipping", "rates", "by-courier", normalizedCourierId, filters ?? {}],

    queryFn: async () => {
      if (!normalizedCourierId) {
        throw new Error("Courier ID is required");
      }

      const response = (await shippingRateService.getByCourier(
        normalizedCourierId,
        filters
      ));

      const payload: ShippingRateListPayload = response.data;

      return {
        items: payload.items ?? [],
        pagination: payload.pagination,
        stats: payload.stats,
      };
    },

    enabled: enabled && normalizedCourierId != null,
    staleTime: 60 * 1000,
  });

  const rates = query.data?.items ?? [];

  console.log("query.data", query.data)

  return {
    shippingRates: rates,
    shippingRatesPagination: query.data?.pagination ?? null,
    shippingRatesStats: query.data?.stats ?? null,
    isShippingRatesLoading: query.isLoading,
    isShippingRatesFetching: query.isFetching,
    shippingRatesError: query.error,
    refetchShippingRates: query.refetch,
  };
}