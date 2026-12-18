import { useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";
import type { ICartItem } from "@/features/cart/model/types/cart.types";
import { ensureGuestCartSynced } from "@/features/cart/services/cartSyncService";

interface CartSyncProviderProps {
  children: ReactNode;
}

export const CartSyncProvider = ({
  children,
}: CartSyncProviderProps) => {
  const queryClient = useQueryClient();

  const userId = useAuthStore((state) => state.user?.id);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const guestToken = useCartStore((state) => state.guestToken);
  const retryGuestCartSync = useCartStore(
    (state) => state.retryGuestCartSync
  );

  useEffect(() => {
    if (
      !isInitialized ||
      !isAuthenticated ||
      userId == null ||
      !guestToken
    ) {
      return;
    }

    let cancelled = false;

    const sync = async () => {
      try {
        const mergedCart = await ensureGuestCartSynced(
          retryGuestCartSync
        );

        if (cancelled) return;

        const currentAuth = useAuthStore.getState();

        if (
          !currentAuth.isAuthenticated ||
          currentAuth.user?.id !== userId
        ) {
          return;
        }

        queryClient.setQueryData<ICartItem[]>(
          ["cart", "user", userId],
          mergedCart
        );
      } catch (error) {
        if (!cancelled) {
          console.error("[CART SYNC] Guest cart merge failed:", error);
        }
      }
    };

    void sync();

    return () => {
      cancelled = true;
    };
  }, [
    isInitialized,
    userId,
    guestToken,
    retryGuestCartSync,
    queryClient,
    isAuthenticated
  ]);

  return <>{children}</>;
};

export default CartSyncProvider;