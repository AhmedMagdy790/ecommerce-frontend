import { useQuery } from "@tanstack/react-query";
import { orderApi } from "@/api/client";
import type { OrderListResponse } from "@/features/order/model/types/order.api";
import type { Order } from "@/features/order/model/types/order.types";
import { mapOrdersList } from "@/features/order/dashboard/mappers/mapOrderData";

export interface OrdersFilters {
  page?: number;
  per_page?: number;
  status?: string;
}

export function useOrders(filters: OrdersFilters = {}) {
  const {
    data: orders,
    isLoading,
    isError,
    error,
  } = useQuery<Order<string>[], Error>({
    queryKey: ["my-orders", filters],
    queryFn: async () => {
      const response = await orderApi.getMyOrders<OrderListResponse<string>>();
      const rawItems = response.data?.items ?? [];

      return mapOrdersList(
        rawItems
      );
    },
    staleTime:1,
  });

  return {
    orders: orders ?? [],
    isLoading,
    isError,
    error,
  };
}