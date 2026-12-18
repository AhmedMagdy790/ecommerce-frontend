import { useCheckoutSelectionStore } from "@/features/checkout/model/store/checkout-selection.store";

export function useCheckoutSelection() {
  const selectedItems = useCheckoutSelectionStore(
    (state) => state.selectedItems
  );

  const hasHydrated = useCheckoutSelectionStore(
    (state) => state.hasHydrated
  );

  const toggleItem = useCheckoutSelectionStore(
    (state) => state.toggleItem
  );

  const toggleAll = useCheckoutSelectionStore(
    (state) => state.toggleAll
  );

  const isSelected = useCheckoutSelectionStore(
    (state) => state.isSelected
  );

  const removeItem = useCheckoutSelectionStore(
    (state) => state.removeItem
  );

  const clearSelection = useCheckoutSelectionStore(
    (state) => state.clearSelection
  );

  return {
    selectedItems,
    hasHydrated,
    toggleItem,
    toggleAll,
    isSelected,
    removeItem,
    clearSelection,
    selectedCount: selectedItems.length,
    hasSelection: selectedItems.length > 0,
  };
}