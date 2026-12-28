import { createFeatureStore } from "@/shared/store/createFeatureStore";
import shippingRateService from "../../api/shipping-rate.service";
import shippingRateAdapter from "../../adapters/shipping-rate.adapter";

import type { TranslatedText } from "@/shared/types/types";
import type {
  ShippingRate,
  ShippingRateFilters,
} from "../types/rate.types";

import type {
  CreateShippingRateDto,
  UpdateShippingRateDto,
} from "../types/shippingRate.dto";

import type {
  ShippingRateDeleteResponse,
  ShippingRateListResponse,
  ShippingRateSingleResponse,
} from "../types/shippingRate.api";

import { ShippingRateStatsHooks } from "./shippingRateStats.store";
import { createShippingRateActions, type ShippingRateCustomActions } from "./shippingRate.actions";



export const useShippingRateStore = createFeatureStore<
  ShippingRate<TranslatedText>,
  CreateShippingRateDto,
  UpdateShippingRateDto,
  ShippingRateFilters,
  ShippingRateListResponse,
  ShippingRateSingleResponse,
  ShippingRateDeleteResponse,
  ShippingRateSingleResponse,
  ShippingRateListResponse,
  ShippingRateSingleResponse,
  ShippingRateDeleteResponse,
  ShippingRateCustomActions,
  boolean
>({
  name: "ShippingRateStore",

  service: shippingRateService,
  adapter: shippingRateAdapter,

  defaultFilters: {},
  defaultSortBy: "id",

  hooks: {
    onFetched: (response) => {
      ShippingRateStatsHooks.onFetched(response.data?.stats);
    },
    onCreated: ShippingRateStatsHooks.onCreated,
    onDeleted: ShippingRateStatsHooks.onDeleted,

    onToggled: (item, nextStatus, previousStatus) => {
      ShippingRateStatsHooks.onToggled(item, previousStatus ?? !nextStatus);
    },
  },

  customActions: createShippingRateActions,

  toggle: {
    extractItem: shippingRateAdapter.fromToggleResponse,
    getStatus: (item) => item.settings.is_active,
    getNextStatus: (currentStatus) => !currentStatus,
    setStatus: (item, status) => ({
      ...item,
      settings: {
        ...item.settings,
        is_active: status,
      },
    }),
    errorMessage: "فشل تغيير حالة سعر الشحن",
  },
});