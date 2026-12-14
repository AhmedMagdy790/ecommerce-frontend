// src/features/shipping/hooks/useShippingRatePage.ts

import { useShippingRateTable } from "./useShippingRateTable";
import { useShippingRateActions } from "./useShippingRateActions";
import { useModal } from "@/shared/hooks/useModal";
import type { ShippingRate } from "../model/types/rate.types";
import type { TranslatedText } from "@/shared/types/types";

export function useShippingRatePage() {
  const table = useShippingRateTable();
  const modal = useModal<ShippingRate<TranslatedText>>();
  
  const actions = useShippingRateActions();

  return {
    ...table,
    ...modal,
    ...actions,
  };
}