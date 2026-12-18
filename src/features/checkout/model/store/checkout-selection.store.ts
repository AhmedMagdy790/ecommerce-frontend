import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { CartItemData } from "@/features/cart/model/types/cart.types";

export interface CheckoutSelectionItem {
  product_variant_id: number;
  quantity: number;
}

interface CheckoutSelectionState {
  selectedItems: CheckoutSelectionItem[];

  toggleItem: (item: CartItemData) => void;
  toggleAll: (items: CartItemData[]) => void;

  isSelected: (productVariantId: number | string) => boolean;

  updateQuantity: (productVariantId: number | string, quantity: number) => void;
  removeItem: (productVariantId: number | string) => void;

  clearSelection: () => void;
}

function toSelectionItem(item: CartItemData): CheckoutSelectionItem {
  return {
    product_variant_id: Number(item.product_variant_id),
    quantity: Number(item.quantity),
  };
}

function isValidItem(item: CheckoutSelectionItem): boolean {
  return (
    Number.isSafeInteger(item.product_variant_id) &&
    item.product_variant_id > 0 &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0
  );
}

export const useCheckoutSelectionStore = create<CheckoutSelectionState>()(
  persist(
    (set, get) => ({
      selectedItems: [],

      toggleItem: (item) => {
        const normalizedItem = toSelectionItem(item);

        if (!isValidItem(normalizedItem)) return;

        const variantId = normalizedItem.product_variant_id;

        set((state) => ({
          selectedItems: state.selectedItems.some(
            (selected) => selected.product_variant_id === variantId,
          )
            ? state.selectedItems.filter(
                (selected) => selected.product_variant_id !== variantId,
              )
            : [...state.selectedItems, normalizedItem],
        }));
      },

      toggleAll: (items) => {
        const validItems = [
          ...new Map<number, CheckoutSelectionItem>(
            items
              .map(toSelectionItem)
              .filter(isValidItem)
              .map((item) => [item.product_variant_id, item] as const)
          ).values(),
        ];

        const selectedIds = new Set(
          get().selectedItems.map((item) => item.product_variant_id),
        );

        const allSelected =
          validItems.length > 0 &&
          validItems.every((item) => selectedIds.has(item.product_variant_id));

        set((state) => ({
          selectedItems: allSelected
            ? state.selectedItems.filter(
                (selected) =>
                  !validItems.some(
                    (item) =>
                      item.product_variant_id === selected.product_variant_id,
                  ),
              )
            : [
                ...state.selectedItems.filter(
                  (selected) =>
                    !validItems.some(
                      (item) =>
                        item.product_variant_id === selected.product_variant_id,
                    ),
                ),
                ...validItems,
              ],
        }));
      },

      isSelected: (productVariantId) =>
        get().selectedItems.some(
          (item) => item.product_variant_id === Number(productVariantId),
        ),

      updateQuantity: (productVariantId, quantity) => {
        if (!Number.isSafeInteger(quantity) || quantity <= 0) {
          return;
        }

        set((state) => ({
          selectedItems: state.selectedItems.map((item) =>
            item.product_variant_id === Number(productVariantId)
              ? { ...item, quantity }
              : item,
          ),
        }));
      },

      removeItem: (productVariantId) =>
        set((state) => ({
          selectedItems: state.selectedItems.filter(
            (item) =>
              Number(item.product_variant_id) !==
              Number(productVariantId)
          ),
        })),

      clearSelection: () => set({ selectedItems: [] }),
    }),
    {
      name: "checkout-selection",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedItems: state.selectedItems,
      }),
    },
  ),
);
