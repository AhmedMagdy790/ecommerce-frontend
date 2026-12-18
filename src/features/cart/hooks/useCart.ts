import { useEffect, useMemo } from "react";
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
import { useCheckoutSelectionStore } from "@/features/checkout/model/store/checkout-selection.store";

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

  const guestToken = useCartStore((state) => state.guestToken);
  const getOrCreateGuestToken = useCartStore(
    (state) => state.getOrCreateGuestToken
  );

  useEffect(() => {
    if (isInitialized && !isAuthenticated && !guestToken) {
      getOrCreateGuestToken();
    }
  }, [
    isInitialized,
    isAuthenticated,
    guestToken,
    getOrCreateGuestToken,
  ]);

  // Each authenticated user has an independent cart cache.
  const cartQueryKey = useMemo(
    () =>
      isAuthenticated
        ? [...CART_QUERY_KEY, "user", user?.id]
        : [...CART_QUERY_KEY, "guest", guestToken],
    [isAuthenticated, user?.id, guestToken]
  );

  const isCartSyncing = useCartStore(
    (state) => state.isSyncing
  );

  const {
    data: serverCartItems = [],
    isLoading: isServerCartLoading,
    isFetching: isServerCartFetching,
    isFetched: isServerCartFetched,
    isError,
    error,
  } = useQuery<ICartItem[]>({
    queryKey: cartQueryKey,
    queryFn: () => cartService.getCartItems(),
    enabled:
      isInitialized &&
      (isAuthenticated || !!guestToken) &&
      !isCartSyncing,
    staleTime: 1000 * 60 * 5,
  });

  const cartItems: CartItemData[] = isAuthenticated
    ? serverCartItems
    : guestCartItems;

  const totalItems = isAuthenticated
    ? serverCartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      )
    : guestTotalItems();

  // Add to cart - Optimistic Update
  const addToCartMutation = useMutation({
    mutationFn: (data: AddToCartInput) =>
      cartService.addToCart({
        product_variant_id: data.product_variant_id,
        quantity: data.quantity,
      }),

    onMutate: async (data) => {
      await queryClient.cancelQueries({
        queryKey: cartQueryKey,
      });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey) ?? [];

      const variantId = Number(data.product_variant_id);

      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (currentCart = []) => {
          const existingItem = currentCart.find(
            (item) =>
              Number(item.product_variant_id) === variantId
          );

          if (existingItem) {
            const quantity = existingItem.quantity + data.quantity;

            return currentCart.map((item) =>
              Number(item.product_variant_id) === variantId
                ? {
                    ...item,
                    quantity,
                    item_total: quantity * item.variant.price,
                  }
                : item
            );
          }

          const optimisticItem: ICartItem = {
            id: -variantId,
            product_variant_id: variantId,
            quantity: data.quantity,
            item_total: data.quantity * data.variant.price,
            product: {
              id: 0,
              name: data.product.name,
              slug: "",
              thumbnail: data.product.thumbnail,
            },
            variant: {
              ...data.variant,
              id: variantId,
            },
          };

          return [...currentCart, optimisticItem];
        }
      );

      return { previousCart };
    },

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

          return currentCart.map((item, index) =>
            index === existingIndex ? addedItem : item
          );
        }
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

    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: cartQueryKey,
      });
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

      void cartService.addToCart({
        product_variant_id: data.product_variant_id,
        quantity: data.quantity,
      }).catch((error) => {
        console.error("[CART] Guest add failed:", error);
        toast.error(t("addError"));
      });

      return true;
    }

    try {
      await addToCartMutation.mutateAsync(data);
      return true;
    } catch {
      return false;
    }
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

      useCheckoutSelectionStore
        .getState()
        .updateQuantity(id, quantity);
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

    useCheckoutSelectionStore
      .getState()
      .updateQuantity(id, quantity);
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
    } else {
      const serverItem = serverCartItems.find(
        (item) =>
          Number(item.product_variant_id) ===
          Number(productVariantId)
      );

      if (!serverItem) {
        throw new Error("Cart item not found");
      }

      await removeFromCartMutation.mutateAsync(serverItem.id);
    }

    useCheckoutSelectionStore
      .getState()
      .removeItem(productVariantId);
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
      await cartService.clearCart();
      guestClearCart();
    } else {
      await clearCartMutation.mutateAsync();
    }

    useCheckoutSelectionStore.getState().clearSelection();
  };

  return {
    cartItems,
    totalItems,

    isLoading:
      !isInitialized ||
      isCartSyncing ||
      (isAuthenticated && isServerCartLoading),

    isError: isAuthenticated ? isError : false,
    error: isAuthenticated ? error : null,

    isFetching: isServerCartFetching,
    isFetched: isServerCartFetched,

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