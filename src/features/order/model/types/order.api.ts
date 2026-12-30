// src/features/order/model/types/order.api.ts

import type { PaginationMeta, SuccessApiResponse } from "@/shared/types/api.types";
import type { Order, OrderStatsData } from "./order.types";
import type { OrderDetailsApi } from "./order-details.api.types";
import type { TranslatedText } from "@/shared/types/types";

export type OrderListResponse<TText = TranslatedText> = SuccessApiResponse<{
  items: Order<TText>[];
  pagination: PaginationMeta;
  stats: OrderStatsData;
}>;

export type OrderSingleResponse = SuccessApiResponse<{
  order: Order<TranslatedText>;
}>;

export type OrderDetailsResponse = SuccessApiResponse<{
  order: OrderDetailsApi;
}>;

export type OrderDeleteResponse = SuccessApiResponse<null>;