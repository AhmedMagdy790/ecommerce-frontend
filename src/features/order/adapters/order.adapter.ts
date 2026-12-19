
import type { PaginationMeta } from "@/shared/types/api.types";
import type { TranslatedText } from "@/shared/types/types";

import type {
  Order,
  OrderStatsData,
} from "../model/types/order.types";

import type {
  OrderListResponse,
  OrderSingleResponse,
} from "../model/types/order.api";

import type {
  CreateOrderDto,
  UpdateOrderDto,
} from "../model/types/order.dto";

import type { OrderFormData } from "../model/schema/orderSchema";

import { extractStatsSafely } from "@/shared/utils/helper";

const DEFAULT_PAGINATION: PaginationMeta = {
  type: "server",
  current_page: 1,
  last_page: 1,
  per_page: 15,
  total: 0,
};

const DEFAULT_STATS: OrderStatsData = {
  total: 0,
  pending: 0,
  processing: 0,
  shipped: 0,
  completed: 0,
  cancelled: 0,
  returned: 0,
  trashed: 0,
};

export const orderAdapter = {
  fromListResponse(
    response: OrderListResponse,
  ): Order<TranslatedText>[] {
    return response.data.items ?? [];
  },

  fromSingleResponse(
    response: OrderSingleResponse,
  ): Order<TranslatedText> {
    return response.data.order;
  },

  fromCreateResponse(
    response: OrderSingleResponse,
  ): Order<TranslatedText> {
    return response.data.order;
  },

  fromUpdateResponse(
    response: OrderSingleResponse,
  ): Order<TranslatedText> {
    return response.data.order;
  },

  fromToggleResponse(
    response: OrderSingleResponse,
  ): Order<TranslatedText> {
    return response.data.order;
  },

  extractPagination(
    response: OrderListResponse,
  ): PaginationMeta {
    return response.data.pagination ?? DEFAULT_PAGINATION;
  },

  extractStats(
    response: OrderListResponse,
  ): OrderStatsData {
    return extractStatsSafely(
      response.data.stats,
      DEFAULT_STATS,
    );
  },

  toCreateDto(
    formData: OrderFormData,
  ): CreateOrderDto {
    return {
      user_id: formData.user_id ?? null,
      customer_name: formData.customer_name ?? "",
      phone_primary: formData.phone_primary ?? "",
      phone_secondary: formData.phone_secondary ?? null,
      customer_email: formData.customer_email ?? null,
      shipping_address: formData.shipping_address ?? "",
      shipping_address2: formData.shipping_address2 ?? null,
      city_id: Number(formData.city_id),
      shipping_rate_id: Number(formData.shipping_rate_id),
      payment_gateway_id: Number(formData.payment_gateway_id),
      coupon_code: formData.coupon_code ?? null,
      notes: formData.notes ?? null,
      idempotency_key: formData.idempotency_key,
      items: formData.items.map((item) => ({
        product_variant_id: Number(item.product_variant_id),
        quantity: Number(item.quantity),
      })),
    };
  },

  toUpdateDto(
    formData: OrderFormData,
  ): UpdateOrderDto {
    // يجب تنفيذ التحويل حسب عقد UpdateOrderDto الفعلي.
    // لا نفترض أن بيانات الإنشاء هي نفسها بيانات التحديث.
    return this.toCreateDto(formData);
  },
};

export default orderAdapter;