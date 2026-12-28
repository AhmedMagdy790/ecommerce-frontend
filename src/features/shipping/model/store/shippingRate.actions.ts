import { createCustomActions } from "@/shared/store/createCustomActions";
import { createAsyncAction } from "@/shared/store/asyncAction";

import type { CombinedFeatureState } from "@/shared/store/createFeatureStore";
import type { TranslatedText } from "@/shared/types/types";

import shippingRateService from "../../api/shipping-rate.service";

import type {
  ShippingRate,
  ShippingRateFilters,
} from "../types/rate.types";

import type {
  BulkCreateShippingRateDto,
  CreateShippingRateDto,
  UpdateShippingRateDto,
} from "../types/shippingRate.dto";

export interface ShippingRateCustomActions {
  isBulkSubmitting: boolean;
  bulkStoreError: string | null;

  bulkStore(
    payload: BulkCreateShippingRateDto
  ): Promise<void>;
  clearBulkStoreError(): void;
}

type ShippingRateFeatureState =
  CombinedFeatureState<
    ShippingRate<TranslatedText>,
    CreateShippingRateDto,
    UpdateShippingRateDto,
    ShippingRateFilters
  > &
  ShippingRateCustomActions;

export const createShippingRateActions = createCustomActions<
  ShippingRateFeatureState,
  ShippingRateCustomActions
>(({ set, get }) => {
  const executeBulk = createAsyncAction(
    set,
    "isBulkSubmitting",
    "bulkStoreError"
  );

  return {
    isBulkSubmitting: false,
    bulkStoreError: null,

    clearBulkStoreError() {
      set((state) => {
        state.bulkStoreError = null;
      });
    },

    async bulkStore(payload) {
      await executeBulk(
        async () => {
          await shippingRateService.bulkStore(payload);

          // تحديث القائمة والإحصائيات بعد نجاح الحفظ.
          // فشل إعادة التحميل لا يعني فشل عملية الحفظ نفسها.
          try {
            await get().reload();
          } catch {
            // fetchError سيتولى تسجيل خطأ إعادة التحميل.
          }
        },
        "فشل حفظ أسعار الشحن للمدن المحددة"
      );
    },
  };
});