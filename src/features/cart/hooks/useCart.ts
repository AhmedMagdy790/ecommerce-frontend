import { useMemo } from "react";
import toast from "react-hot-toast";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useTranslation } from "react-i18next";

import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";

import type {
  AddToCartInput,
  CartItemData,
  ICartItem,
} from "@/features/cart/model/types/cart.types";

import cartService from "@/features/cart/services/cartService";

export const CART_QUERY_KEY = ["cart"];

export function useCart() {
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore(
    (state) => state.isInitialized
  );
  const { t } = useTranslation("cart");

  const isAuthenticated = !!user;

  // Guest Cart - Zustand
  const guestCartItems = useCartStore((state) => state.items);
  const guestAddToCart = useCartStore((state) => state.addToCart);
  const guestUpdateQuantity = useCartStore(
    (state) => state.updateQuantity
  );
  const guestRemoveFromCart = useCartStore(
    (state) => state.removeFromCart
  );
  const guestClearCart = useCartStore((state) => state.clearCart);
  const guestTotalItems = useCartStore(
    (state) => state.getTotalItems
  );

  // Each authenticated user has an independent cart cache.
  const cartQueryKey = useMemo(
    () => [...CART_QUERY_KEY, user?.id],
    [user?.id]
  );

  const isCartSyncing = useCartStore(
  (state) => state.isSyncing
);

  const {
    data: serverCartItems = [],
    isLoading: isServerCartLoading,
    isError,
    error,
  } = useQuery<ICartItem[]>({
    queryKey: cartQueryKey,
    queryFn: () => cartService.getCartItems(),
    enabled:
      isInitialized &&
      isAuthenticated &&
      !isCartSyncing,
    staleTime: 1000 * 60 * 5,
  });

  // Select the correct cart source.
  const cartItems: CartItemData[] = isAuthenticated
    ? serverCartItems
    : guestCartItems;

  const totalItems = isAuthenticated
    ? serverCartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      )
    : guestTotalItems();

  // Add to cart
  const addToCartMutation = useMutation({
    mutationFn: (data: {
      product_variant_id: number | string;
      quantity: number;
    }) => cartService.addToCart(data),

    onSuccess: (addedItem) => {
      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (currentCart = []) => {
          const existingIndex = currentCart.findIndex(
            (item) =>
              Number(item.product_variant_id) ===
              Number(addedItem.product_variant_id)
          );

          if (existingIndex === -1) {
            return [...currentCart, addedItem];
          }

          const updatedCart = [...currentCart];
          updatedCart[existingIndex] = addedItem;

          return updatedCart;
        }
      );
    },
  });

  const addToCart = async (
    data: AddToCartInput
  ): Promise<boolean> => {
    if (!isInitialized) {
      toast.error(t("authChecking"));
      return false;
    }

    if (!isAuthenticated) {
      guestAddToCart(data);
      return true;
    }

    // Send only the fields expected by Laravel.
    await addToCartMutation.mutateAsync({
      product_variant_id: data.product_variant_id,
      quantity: data.quantity,
    });

    return true;
  };

  // Update quantity
  const updateQuantityMutation = useMutation({
    mutationFn: ({
      cartItemId,
      quantity,
    }: {
      cartItemId: number;
      quantity: number;
    }) => cartService.updateQuantity(cartItemId, quantity),

    onMutate: async ({ cartItemId, quantity }) => {
      await queryClient.cancelQueries({
        queryKey: cartQueryKey,
      });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey);

      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (old = []) =>
          old.map((item) =>
            item.id === cartItemId
              ? { ...item, quantity }
              : item
          )
      );

      return { previousCart };
    },

    onSuccess: (updatedItem) => {
      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (currentCart = []) =>
          currentCart.map((item) =>
            item.id === updatedItem.id ? updatedItem : item
          )
      );
    },

    onError: (_error, _variables, context) => {
      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(
          cartQueryKey,
          context.previousCart
        );
      }
    },
  });

  const updateQuantity = async ({
    id,
    quantity,
  }: {
    id: number | string;
    quantity: number;
  }) => {
    if (!isAuthenticated) {
      guestUpdateQuantity(id, quantity);
      return;
    }

    const serverItem = serverCartItems.find(
      (item) =>
        item.product_variant_id === Number(id)
    );

    if (!serverItem) {
      throw new Error("Cart item not found");
    }

    await updateQuantityMutation.mutateAsync({
      cartItemId: serverItem.id,
      quantity,
    });
  };

  // Remove from cart
  const removeFromCartMutation = useMutation({
    mutationFn: (cartItemId: number) =>
      cartService.removeFromCart(cartItemId),

    onMutate: async (cartItemId) => {
      await queryClient.cancelQueries({
        queryKey: cartQueryKey,
      });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey);

      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (old = []) =>
          old.filter((item) => item.id !== cartItemId)
      );

      return { previousCart };
    },

    onError: (_error, _cartItemId, context) => {
      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(
          cartQueryKey,
          context.previousCart
        );
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: cartQueryKey,
      });
    },
  });

  const removeFromCart = async (
    productVariantId: number | string
  ) => {
    if (!isAuthenticated) {
      guestRemoveFromCart(productVariantId);
      return;
    }

    const serverItem = serverCartItems.find(
      (item) =>
        item.product_variant_id ===
        Number(productVariantId)
    );

    if (!serverItem) {
      throw new Error("Cart item not found");
    }

    await removeFromCartMutation.mutateAsync(
      serverItem.id
    );
  };

  // Clear cart
  const clearCartMutation = useMutation({
    mutationFn: () => cartService.clearCart(),

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: cartQueryKey,
      });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey);

      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        []
      );

      return { previousCart };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(
          cartQueryKey,
          context.previousCart
        );
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: cartQueryKey,
      });
    },
  });

  const clearCart = async () => {
    if (!isAuthenticated) {
      guestClearCart();
      return;
    }

    await clearCartMutation.mutateAsync();
  };

  return {
    cartItems,
    totalItems,

    isLoading:
      !isInitialized ||
      (isAuthenticated && isServerCartLoading),

    isError: isAuthenticated ? isError : false,
    error: isAuthenticated ? error : null,

    addToCart,
    isAdding: addToCartMutation.isPending,

    updateQuantity,
    isUpdating: updateQuantityMutation.isPending,

    removeFromCart,
    isRemoving: removeFromCartMutation.isPending,

    clearCart,
    isClearing: clearCartMutation.isPending,
  };
}