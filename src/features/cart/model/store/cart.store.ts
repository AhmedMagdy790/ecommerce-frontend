import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type {
  AddToCartInput,
  ILocalCartItem,
} from "../types/cart.types";

interface CartState {
  items: ILocalCartItem[];
  isOpen: boolean;
  isSyncing: boolean;
  pendingMerge: PendingMerge | null;

  
  addToCart: (payload: AddToCartInput) => void;
  updateQuantity: (
    productVariantId: number | string,
    quantity: number
  ) => void;
  removeFromCart: (productVariantId: number | string) => void;
  clearCart: () => void;
  completeGuestCartMerge: () => void;
  getOrCreatePendingMerge: (userId: string | number) => PendingMerge;
  retryGuestCartSync: number;
  requestGuestCartSyncRetry: () => void;
  setIsSyncing: (value: boolean) => void;
  getTotalItems: () => number;
}

export interface PendingMerge {
  mergeId: string;
  userId: string | number;
  items: {
    product_variant_id: number;
    quantity: number;
  }[];
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      pendingMerge: null,
      isSyncing: false,
      retryGuestCartSync: 0,

      requestGuestCartSyncRetry: () => {
          set((state) => {
              if (state.isSyncing || !state.pendingMerge) {
                  return state;
              }

              return {
                  retryGuestCartSync: state.retryGuestCartSync + 1,
              };
          });
      },

      addToCart: (payload) => {
        const variantId = Number(payload.product_variant_id);

        if (
          !Number.isSafeInteger(variantId) ||
          variantId < 1 ||
          !Number.isSafeInteger(payload.quantity) ||
          payload.quantity < 1
        ) {
          return;
        }

        set((state) => {
          if (state.isSyncing || state.pendingMerge) return state;

          const existingItem = state.items.find(
            (item) =>
              Number(item.product_variant_id) === variantId
          );

          if (existingItem) {
            const nextQuantity = existingItem.quantity + payload.quantity;

            if (!Number.isSafeInteger(nextQuantity)) {
              return state;
            }

            return {
              items: state.items.map((item) =>
                Number(item.product_variant_id) === variantId
                  ? {
                      ...item,
                      quantity: nextQuantity,
                    }
                  : item
              ),
              isOpen: true,
            };
          }

          const newItem: ILocalCartItem = {
            product_variant_id: variantId,
            quantity: payload.quantity,
            product: payload.product,
            variant: payload.variant,
          };

          return {
            items: [...state.items, newItem],
            isOpen: true,
          };
        });
      },

      updateQuantity: (productVariantId, quantity) => {
        const variantId = Number(productVariantId);

        if (
          !Number.isSafeInteger(variantId) ||
          variantId < 1 ||
          !Number.isSafeInteger(quantity) ||
          quantity < 1
        ) {
          return;
        }

        set((state) => {
          if (state.isSyncing || state.pendingMerge) return state;

          return {
            items: state.items.map((item) =>
              Number(item.product_variant_id) === variantId
                ? { ...item, quantity }
                : item
            ),
          };
        });
      },

      removeFromCart: (productVariantId) => {
        const variantId = Number(productVariantId);

        if (!Number.isSafeInteger(variantId) || variantId < 1) {
          return;
        }

        set((state) => {
          if (state.isSyncing || state.pendingMerge) return state;

          return {
            items: state.items.filter(
              (item) =>
                Number(item.product_variant_id) !== variantId
            ),
          };
        });
      },

      clearCart: () => {
        set((state) => {
          if (state.isSyncing || state.pendingMerge) return state;

          return {
            items: [],
            pendingMerge: null,
          };
        });
      },

      completeGuestCartMerge: () => {
        set({
          items: [],
          pendingMerge: null,
          isOpen: false,
        });
      },

      getOrCreatePendingMerge: (userId) => {
        const existingPendingMerge = get().pendingMerge;

        if (existingPendingMerge) {
          if (existingPendingMerge.userId !== userId) {
            throw new Error(
              "Pending cart merge belongs to another user."
            );
          }

          return existingPendingMerge;
        }

        const currentItems = get().items;

        if (currentItems.length === 0) {
          throw new Error("Cannot merge an empty guest cart.");
        }

        const pendingMerge: PendingMerge = {
          mergeId: crypto.randomUUID(),
          userId,
          items: get().items.map((item) => ({
            product_variant_id: Number(item.product_variant_id),
            quantity: item.quantity,
          })),
        };

        set({ pendingMerge });

        return pendingMerge;
      },

      setIsSyncing: (value) => {
        set({ isSyncing: value });
      },

      getTotalItems: () =>
        get().items.reduce(
          (total, item) => total + item.quantity,
          0
        ),
    }),
    {
      name: "guest-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        pendingMerge: state.pendingMerge
      }),
    }
  )
);