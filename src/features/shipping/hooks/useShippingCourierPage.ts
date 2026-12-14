// src/features/shipping/hooks/useShippingCourierPage.ts

import { useShippingCourierTable } from "./useShippingCourierTable";
import { useShippingCourierActions } from "./useShippingCourierActions";
import { useModal } from "@/shared/hooks/useModal";
import type { TranslatedText } from "@/shared/types/types";
import type { ShippingCourier } from "../model/types/shipping.types";

export function useShippingCourierPage() {
  const table = useShippingCourierTable();
  const modal = useModal<ShippingCourier<TranslatedText>>();
  
  const actions = useShippingCourierActions(table.showTrashed);

  return {
    ...table,
    ...modal,
    ...actions,
  };
}