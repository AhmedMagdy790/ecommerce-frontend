import { useCheckoutSelectionStore } from "@/features/checkout/model/store/checkout-selection.store";

export function useCheckoutSelection() {
  const selectedItems = useCheckoutSelectionStore(
    (state) => state.selectedItems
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

  const updateQuantity = useCheckoutSelectionStore(
    (state) => state.updateQuantity
  );

  const removeItem = useCheckoutSelectionStore(
    (state) => state.removeItem
  );

  const clearSelection = useCheckoutSelectionStore(
    (state) => state.clearSelection
  );

  return {
    selectedItems,
    toggleItem,
    toggleAll,
    isSelected,
    updateQuantity,
    removeItem,
    clearSelection,
    selectedCount: selectedItems.length,
    hasSelection: selectedItems.length > 0,
  };
}