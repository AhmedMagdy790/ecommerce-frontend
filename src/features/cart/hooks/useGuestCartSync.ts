import { useCallback } from "react";

import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";

export function useGuestCartSync() {
  const userId = useAuthStore((state) => state.user?.id);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const guestToken = useCartStore((state) => state.guestToken);
  const isSyncing = useCartStore((state) => state.isSyncing);
  const syncError = useCartStore((state) => state.syncError);

  const retry = useCallback(async (): Promise<boolean> => {
    if (!isAuthenticated || userId == null || !guestToken) {
      return false;
    }

    useCartStore.getState().requestGuestCartSyncRetry();

    return true;
  }, [isAuthenticated, userId, guestToken]);

  return {
    retry,
    isSyncing,
    syncError,
    hasGuestCart: Boolean(guestToken),
  };
}

export default useGuestCartSync;