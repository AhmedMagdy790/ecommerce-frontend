// src/features/shipping/hooks/useShippingRatePage.ts

import { useShippingRateTable } from "./useShippingRateTable";
import { useShippingRateActions } from "./useShippingRateActions";
import { useModal } from "@/shared/hooks/useModal";
import type { ShippingRate } from "../model/types/rate.types";
import type { TranslatedText } from "@/shared/types/types";

interface UseShippingRatePageParams {
  courierId?: number | string | null;
}

export function useShippingRatePage({ courierId = null }: UseShippingRatePageParams = {}) {
  const hasCourier = courierId != null && courierId !== "";

  const table = useShippingRateTable({ courierId });
  const modal = useModal<ShippingRate<TranslatedText>>();
  const actions = useShippingRateActions({
    courierId,
    onSuccess: () => {

      if (!hasCourier) {
        void table.reload?.();
      }
    },
  });

  return {
    ...table,

    mode: modal.mode,
    editingItem: modal.editingItem,
    isOpen: modal.isOpen,
    openCreateModal: modal.openCreateModal,
    openEditModal: modal.openEditModal,
    closeModal: modal.closeModal,

    ...actions,
  };
}