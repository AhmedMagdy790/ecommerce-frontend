import { useEffect } from "react";
import toast from "react-hot-toast";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useTranslation } from "react-i18next";

import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";
import { useCheckoutSelectionStore } from "@/features/checkout/model/store/checkout-selection.store";

import type {
  AddToCartInput,
  ICartItem,
} from "@/features/cart/model/types/cart.types";

import cartService from "@/features/cart/services/cartService";

export const CART_QUERY_KEY = ["cart"];

export function useCart() {
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const { t } = useTranslation("cart");

  const isAuthenticated = !!user;

  // Guest cart
  const guestCartItems = useCartStore((state) => state.items);
  const guestAddToCart = useCartStore((state) => state.addToCart);
  const guestUpdateQuantity = useCartStore((state) => state.updateQuantity);
  const guestRemoveFromCart = useCartStore((state) => state.removeFromCart);
  const guestClearCart = useCartStore((state) => state.clearCart);
  const guestTotalItems = useCartStore((state) => state.getTotalItems);

  const guestToken = useCartStore((state) => state.guestToken);
  const getOrCreateGuestToken = useCartStore(
    (state) => state.getOrCreateGuestToken
  );
  const isCartSyncing = useCartStore((state) => state.isSyncing);

  useEffect(() => {
    if (isInitialized && !isAuthenticated && !guestToken) {
      getOrCreateGuestToken();
    }
  }, [isInitialized, isAuthenticated, guestToken, getOrCreateGuestToken]);

  const cartQueryKey = isAuthenticated
    ? [...CART_QUERY_KEY, "user", user.id]
    : [...CART_QUERY_KEY, "guest", guestToken];

  const {
    data: serverCartItems = [],
    isLoading: isServerCartLoading,
    isFetching: isServerCartFetching,
    isFetched: isServerCartFetched,
    isError,
    error,
  } = useQuery<ICartItem[]>({
    queryKey: cartQueryKey,
    queryFn: cartService.getCartItems,
    enabled:
      isInitialized &&
      (isAuthenticated || !!guestToken) &&
      !isCartSyncing,
    staleTime: 1000 * 60 * 5,
  });

  const cartItems = isAuthenticated ? serverCartItems : guestCartItems;

  const totalItems = isAuthenticated
    ? cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      )
    : guestTotalItems();

  const findServerCartItem = (idOrVariantId: number | string) =>
    serverCartItems.find(
      (item) =>
        Number(item.product_variant_id) === Number(idOrVariantId) ||
        Number(item.id) === Number(idOrVariantId)
    );

  // Add to cart
  const addToCartMutation = useMutation({
    mutationFn: (data: AddToCartInput) =>
      cartService.addToCart({
        product_variant_id: data.product_variant_id,
        quantity: data.quantity,
      }),

    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });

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
          const exists = currentCart.some(
            (item) =>
              Number(item.product_variant_id) ===
              Number(addedItem.product_variant_id)
          );

          return exists
            ? currentCart.map((item) =>
                Number(item.product_variant_id) ===
                Number(addedItem.product_variant_id)
                  ? addedItem
                  : item
              )
            : [...currentCart, addedItem];
        }
      );
    },

    onError: (_error, _variables, context) => {
      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(cartQueryKey, context.previousCart);
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  const addToCart = async (data: AddToCartInput): Promise<boolean> => {
    if (!isInitialized) {
      toast.error(t("authChecking"));
      return false;
    }

    if (!isAuthenticated) {
      guestAddToCart(data);

      try {
        await cartService.addToCart({
          product_variant_id: data.product_variant_id,
          quantity: data.quantity,
        });
        return true;
      } catch (error) {
        console.error("[CART] Guest add failed:", error);
        toast.error(t("addError"));
        // اختياري: rollback محلي إذا كان السيرفر هو المصدر الأساسي للضيف
        return false;
      }
    }

    try {
      await addToCartMutation.mutateAsync(data);
      return true;
    } catch {
      toast.error(t("addError"));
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
      await queryClient.cancelQueries({ queryKey: cartQueryKey });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey);

      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (old = []) =>
          old.map((item) =>
            item.id === cartItemId ? { ...item, quantity } : item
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
        queryClient.setQueryData(cartQueryKey, context.previousCart);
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

    const serverItem = findServerCartItem(id);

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
      await queryClient.cancelQueries({ queryKey: cartQueryKey });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey);

      queryClient.setQueryData<ICartItem[]>(
        cartQueryKey,
        (old = []) => old.filter((item) => item.id !== cartItemId)
      );

      return { previousCart };
    },

    onError: (_error, _cartItemId, context) => {
      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(cartQueryKey, context.previousCart);
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  const removeFromCart = async (
    productVariantId: number | string
  ) => {
    if (isAuthenticated) {
      const serverItem = findServerCartItem(productVariantId);

      if (!serverItem) {
        throw new Error("Cart item not found");
      }

      await removeFromCartMutation.mutateAsync(serverItem.id);
    } else {
      guestRemoveFromCart(productVariantId);
    }

    useCheckoutSelectionStore
      .getState()
      .removeItem(productVariantId);
  };

  // Clear cart
  const clearCartMutation = useMutation({
    mutationFn: cartService.clearCart,

    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });

      const previousCart =
        queryClient.getQueryData<ICartItem[]>(cartQueryKey);

      queryClient.setQueryData<ICartItem[]>(cartQueryKey, []);

      return { previousCart };
    },

    onError: (_error, _variables, context) => {
      if (context?.previousCart !== undefined) {
        queryClient.setQueryData(cartQueryKey, context.previousCart);
      }
    },

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: cartQueryKey });
    },
  });

  const clearCart = async () => {
    if (isAuthenticated) {
      await clearCartMutation.mutateAsync();
    } else {
      await cartService.clearCart();
      guestClearCart();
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