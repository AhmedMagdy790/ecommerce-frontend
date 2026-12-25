import { createCustomActions } from "@/shared/store/createCustomActions";
import { createAsyncAction } from "@/shared/store/asyncAction";

import type { CombinedFeatureState } from "@/shared/store/createFeatureStore";
import type { TranslatedText } from "@/shared/types/types";

import { countryService } from "../../api/country.service";
import type { Country, CountryFilters } from "../types/country.types";

export interface BulkCountryStatusDto {
  ids: (number | string)[];
  is_active: boolean;
}

export interface CountryCustomActions {
  isBulkUpdating: boolean;
  bulkStatusError: string | null;

  bulkUpdateStatus(payload: BulkCountryStatusDto): Promise<void>;
}

type CountryFeatureState =
  CombinedFeatureState<Country<TranslatedText>, any, any, CountryFilters> &
  CountryCustomActions & {
    reload?: () => Promise<void>;
  };

export const createCountryActions = createCustomActions<
  CountryFeatureState,
  CountryCustomActions
>(({ set, get }) => {
  const executeBulkStatus = createAsyncAction(
    set,
    "isBulkUpdating",
    "bulkStatusError"
  );

  return {
    isBulkUpdating: false,
    bulkStatusError: null,

    async bulkUpdateStatus(payload) {
      await executeBulkStatus(async () => {
        await countryService.bulkUpdateStatus(payload);

        try {
          await get().reload?.();
        } catch {
          // fetchError سيتولى تسجيل خطأ إعادة التحميل.
        }
      }, "فشل تحديث حالة الدول المحددة");
    },
  };
});