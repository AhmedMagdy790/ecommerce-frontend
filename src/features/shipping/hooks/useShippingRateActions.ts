// src/features/shipping/hooks/useShippingRateActions.ts

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { confirm } from "@/shared/components/confirmModal/confirm";
import { useTranslation } from "react-i18next";
import { useShippingRateStore } from "../model/store/shippingRate.store";
import type { BulkCreateShippingRateDto } from "../model/types/shippingRate.dto";
import { normalizeEntityId, type EntityIdInput } from "@/shared/utils/id";

interface UseShippingRateActionsParams {
  courierId?: EntityIdInput;
  onSuccess?: () => void;
}

export function useShippingRateActions({
  courierId = null,
  onSuccess,
}: UseShippingRateActionsParams = {}) {
  const { t } = useTranslation("common");
  const queryClient = useQueryClient();

  const {
    delete: deleteRate,
    toggleStatus,
    isToggling,
    toggleError,
    togglingId,
    bulkStore,
    isBulkSubmitting,
    bulkStoreError,
  } = useShippingRateStore();

  const invalidateCourierRates = useCallback(
    async (targetCourierId?: EntityIdInput) => {
      const normalizedId = normalizeEntityId(targetCourierId);
      await queryClient.invalidateQueries({
        queryKey: normalizedId
          ? ["shipping", "rates", "by-courier", normalizedId]
          : ["shipping", "rates", "by-courier"],
        exact: false,
      });

      onSuccess?.();
    },
    [queryClient, onSuccess]
  );

  const handleDelete = useCallback(
    async (id: string | number) => {
      const result = await confirm({
        title: t("shipping.rateDelete.title", "حذف سعر الشحن"),
        description: t(
          "shipping.rateDelete.description",
          "هل أنت متأكد من حذف سعر الشحن هذا؟ لا يمكن التراجع عن هذا الإجراء."
        ),
        confirmText: t("common.confirm", "تأكيد"),
        cancelText: t("common.cancel", "إلغاء"),
      });

      if (!result || !id) return;

      await deleteRate(id);
      await invalidateCourierRates(courierId);
    },
    [deleteRate, invalidateCourierRates, courierId, t]
  );

  const handleBulkStore = useCallback(
    async (payload: BulkCreateShippingRateDto) => {
      await bulkStore(payload);

      const targetCourierId = payload.shipping_courier_id ?? courierId;

      await invalidateCourierRates(targetCourierId);
    },
    [bulkStore, invalidateCourierRates, courierId]
  );

  const handleStatusChange = useCallback(
    async (id: number | string) => {
      await toggleStatus(id);
      await invalidateCourierRates(courierId);
    },
    [toggleStatus, invalidateCourierRates, courierId]
  );

  return {
    handleDelete,
    isToggling,
    toggleError,
    togglingId,
    handleStatusChange,

    handleBulkStore,
    isBulkSubmitting,
    bulkStoreError,
  };
}