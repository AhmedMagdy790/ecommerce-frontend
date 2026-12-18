import { useSyncExternalStore } from "react";
import { useCheckoutSelectionStore } from "../model/store/checkout-selection.store";

export function useCheckoutHydrated() {
  return useSyncExternalStore(
    useCheckoutSelectionStore.persist.onFinishHydration,
    useCheckoutSelectionStore.persist.hasHydrated,
    () => false
  );
}