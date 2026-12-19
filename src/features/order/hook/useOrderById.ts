import { useQuery } from "@tanstack/react-query";
import { orderApi } from "@/api/client";
import type { OrderDetailsResponse } from "../model/types/order.api";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useOrderById = (id: string | undefined) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["order", id],
    queryFn: () => orderApi.getOrderById<OrderDetailsResponse>(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });

  return {
    order: data?.data?.order,
    isLoading,
    error: error ? getErrorMessage(error, "Failed to load order data") : null,
  };
};