import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { AddToCartInput, ILocalCartItem } from "../types/cart.types";

interface CartState {
  items: ILocalCartItem[];
  guestToken: string | null;
  isOpen: boolean;
  isSyncing: boolean;
  pendingMerge: PendingMerge | null;
  syncError: string | null;

  addToCart: (payload: AddToCartInput) => void;
  updateQuantity: (productVariantId: number | string, quantity: number) => void;
  removeFromCart: (productVariantId: number | string) => void;
  clearCart: () => void;
  completeGuestCartMerge: () => void;
  getOrCreatePendingMerge: (userId: string | number) => PendingMerge;
  retryGuestCartSync: number;
  setSyncError: (error: string | null) => void;
  requestGuestCartSyncRetry: () => void;
  setIsSyncing: (value: boolean) => void;
  getTotalItems: () => number;
  getOrCreateGuestToken: () => string;
  removeItems: (productVariantIds: number[]) => void;
  clearGuestToken: () => void;
  resetGuestCart: () => void;
}

export interface PendingMerge {
  mergeId: string;
  userId: string | number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      pendingMerge: null,
      isSyncing: false,
      retryGuestCartSync: 0,
      guestToken: null,
      syncError: null,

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

      getOrCreateGuestToken: () => {
        const existingToken = get().guestToken;

        if (existingToken) {
          return existingToken;
        }

        const guestToken = crypto.randomUUID();

        set({ guestToken });

        return guestToken;
      },

      clearGuestToken: () => {
        set({ guestToken: null });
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
            (item) => Number(item.product_variant_id) === variantId,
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
                  : item,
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
                : item,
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
              (item) => Number(item.product_variant_id) !== variantId,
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
          guestToken: null,
          isOpen: false,
          syncError: null,
          isSyncing: false,
          retryGuestCartSync: 0,
        });
      },

      removeItems: (productVariantIds) => {
        const variantIds = new Set(productVariantIds.map(Number));

        set((state) => {
          if (state.isSyncing || state.pendingMerge) return state;

          return {
            items: state.items.filter(
              (item) => !variantIds.has(Number(item.product_variant_id)),
            ),
          };
        });
      },

      getOrCreatePendingMerge: (userId) => {
        const existing = get().pendingMerge;

        if (existing) {
          if (String(existing.userId) !== String(userId)) {
            throw new Error("Pending cart merge belongs to another user.");
          }

          return existing;
        }

        const pendingMerge: PendingMerge = {
          mergeId: crypto.randomUUID(),
          userId,
        };

        set({ pendingMerge });

        return pendingMerge;
      },

      setIsSyncing: (value) => {
        set({ isSyncing: value });
      },

      setSyncError: (error) => set({ syncError: error }),

      resetGuestCart: () => {
        set({
          items: [],
          guestToken: null,
          pendingMerge: null,
          isOpen: false,
          isSyncing: false,
          syncError: null,
          retryGuestCartSync: 0,
        });
      },

      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),
    }),
    {
      name: "guest-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        pendingMerge: state.pendingMerge,
        guestToken: state.guestToken,
      }),
    },
  ),
);