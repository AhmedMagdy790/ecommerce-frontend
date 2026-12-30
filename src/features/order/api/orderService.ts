import { adminApi } from "@/api/client";

import type { SuccessApiResponse } from "@/shared/types/api.types";
import type { TranslatedText } from "@/shared/types/types";

import type {
  Order,
  OrderFilters,
} from "../model/types/order.types";

import type {
  CreateOrderDto,
  UpdateOrderDto,
  UpdateOrderPaymentStatusDto,
  UpdateOrderStatusDto,
} from "../model/types/order.dto";

import type {
  OrderListResponse,
  OrderSingleResponse,
} from "../model/types/order.api";

export const orderServices = {
  getAll(params?: OrderFilters) {
    return adminApi.getOrders<OrderListResponse>(params);
  },

  create(payload: CreateOrderDto) {
    return adminApi.createOrder<
      SuccessApiResponse<{ order: Order<TranslatedText> }>,
      CreateOrderDto
    >(payload);
  },

  getTrashed(params?: OrderFilters) {
    return adminApi.getTrashedOrders<OrderListResponse>(params);
  },

  getOrderById(id: number | string) {
    return adminApi.getOrderById<OrderSingleResponse>(id);
  },

  update(id: number | string, payload: UpdateOrderDto) {
    return adminApi.updateOrder<
      SuccessApiResponse<{ order: Order<TranslatedText> }>,
      UpdateOrderDto
    >(id, payload);
  },

  updateStatus(id: number | string, payload: UpdateOrderStatusDto) {
    return adminApi.updateOrderStatus<
      OrderSingleResponse,
      UpdateOrderStatusDto
    >(id, payload);
  },

  updatePaymentStatus(
    id: number | string,
    payload: UpdateOrderPaymentStatusDto
  ) {
    return adminApi.updateOrderPaymentStatus<
      OrderSingleResponse,
      UpdateOrderPaymentStatusDto
    >(id, payload);
  },

  delete(id: number | string) {
    return adminApi.deleteOrder<SuccessApiResponse<null>>(id);
  },

  restore(id: number | string) {
    return adminApi.restoreOrder<
      SuccessApiResponse<{ order: Order<TranslatedText> }>
    >(id);
  },

  forceDelete(id: number | string) {
    return adminApi.forceDeleteOrder<SuccessApiResponse<null>>(id);
  },
};

export default orderServices;