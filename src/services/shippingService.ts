// src/services/shippingService.ts

import { storeApi } from "@/api/client";
import type {
  ShippingCalculationRequest,
  ShippingCalculationResponse,
  ShippingOption,
} from "@/shared/utils/shipping";


export const shippingService = {

  // 2. جلب خيارات الشحن المتاحة لمدينة معينة
  async getShippingOptions(data: {
    city_id: number;
    items: ShippingCalculationRequest["items"];
  }): Promise<ShippingOption[]> {
    const response = await storeApi.optionsShipping(data);

    return response.data;
  },

  async calculateShipping(
    data: ShippingCalculationRequest,
    options?: { signal?: AbortSignal }
  ): Promise<ShippingCalculationResponse> {
    const response = await storeApi.calculateShipping(
      data,
      options
    );

    return response.data.shipping_calculation;
  },

  // 4. جلب الأسعار المتاحة لمدينة معينة مع الحساب الفوري
  async getAvailableRates(
    cityId: number | string,
    params: {
      weight: number;
      subtotal: number;
      payment_method?: string;
    },
  ): Promise<ShippingOption[]> {
    const response = await storeApi.availableRatesShipping(cityId, params);

    return response.data;
  },
};