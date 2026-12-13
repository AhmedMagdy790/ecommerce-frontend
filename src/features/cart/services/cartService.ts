// src/features/cart/services/cartService.ts

import { storeApi } from "@/api/client";
import type { SuccessApiResponse } from "@/shared/types/api.types";
import type { CartMergePayload, ICartItem } from "../model/types/cart.types";

export const cartService = {
    /**
     * Get all cart items for the authenticated user.
     */
    getCartItems: async (): Promise<ICartItem[]> => {
        const response = await storeApi.getCart();

        return response.data.cart_items ?? [];
    },

    /**
     * Merge guest cart items into the authenticated user's cart.
     */
    mergeCart: async (payload: CartMergePayload): Promise<ICartItem[]> => {
        const response = await storeApi.mergeCart<
            SuccessApiResponse<{ cart_items: ICartItem[] }>
        >(payload);

        return response.data.cart_items ?? [];
    },

    /**
     * Add the requested quantity to an item variant in the cart.
     */
    addToCart: async (
        payload: {
            product_variant_id: number | string;
            quantity: number;
        }
    ): Promise<ICartItem> => {
        const response = await storeApi.addToCart(payload);

        return response.data.cart_item;
    },

    /**
     * Set the exact quantity of an existing cart item.
     */
    updateQuantity: async (
        id: string | number,
        quantity: number
    ): Promise<ICartItem> => {
        const response = await storeApi.updateCartItem<
            SuccessApiResponse<{ cart_item: ICartItem }>
        >(id, { quantity });

        return response.data.cart_item;
    },

    /**
     * Remove a specific cart item by its ID.
     */
    removeFromCart: async (id: string | number): Promise<void> => {
        await storeApi.removeFromCart(id);
    },

    /**
     * Clear the entire shopping cart.
     */
    clearCart: async (): Promise<void> => {
        await storeApi.clearCart();
    },
};

export default cartService;