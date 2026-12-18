
import { storeApi } from "@/api/client";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import type {
  CartMergePayload,
  ICartItem,
} from "../model/types/cart.types";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "../model/store/cart.store";

const getGuestCartHeaders = () => {
  if (useAuthStore.getState().isAuthenticated) {
    return undefined;
  }

  return {
    headers: {
      "X-Guest-Cart-Token":
        useCartStore.getState().getOrCreateGuestToken(),
    },
  };
};

export const cartService = {
  getCartItems: async (): Promise<ICartItem[]> => {
    const response = await storeApi.getCart(
      getGuestCartHeaders()
    );

    return response.data.cart_items ?? [];
  },

  mergeCart: async (
    payload: CartMergePayload,
    guestToken: string
  ): Promise<ICartItem[]> => {
    if (!guestToken) {
      throw new Error("Guest cart token is missing.");
    }

    const response = await storeApi.mergeCart<
      SuccessApiResponse<{ cart_items: ICartItem[] }>
    >(payload, {
      headers: {
        "X-Guest-Cart-Token": guestToken,
      },
    });

    return response.data.cart_items ?? [];
  },

  addToCart: async (payload: {
    product_variant_id: number | string;
    quantity: number;
  }): Promise<ICartItem> => {
    const response = await storeApi.addToCart(
      payload,
      getGuestCartHeaders()
    );

    return response.data.cart_item;
  },

  updateQuantity: async (
    id: string | number,
    quantity: number
  ): Promise<ICartItem> => {
    const response = await storeApi.updateCartItem<
      SuccessApiResponse<{ cart_item: ICartItem }>
    >(
      id,
      { quantity },
      getGuestCartHeaders()
    );

    return response.data.cart_item;
  },

  removeFromCart: async (
    id: string | number
  ): Promise<void> => {
    await storeApi.removeFromCart(
      id,
      getGuestCartHeaders()
    );
  },

  clearCart: async (): Promise<void> => {
    await storeApi.clearCart(
      getGuestCartHeaders()
    );
  },
};

export default cartService;