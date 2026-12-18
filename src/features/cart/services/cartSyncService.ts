import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";
import cartService from "@/features/cart/services/cartService";
import type { ICartItem } from "@/features/cart/model/types/cart.types";
import { getErrorMessage } from "@/shared/utils/handleServerError";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { useCheckoutSelectionStore } from "@/features/checkout/model/store/checkout-selection.store";

let syncPromise: {
  key: string;
  promise: Promise<ICartItem[]>;
} | null = null;

let lastFailedAttempt: {
  key: string;
  retryVersion: number;
} | null = null;

export async function ensureGuestCartSynced(
  retryVersion = 0,
): Promise<ICartItem[]> {
  const authState = useAuthStore.getState();
  const cartState = useCartStore.getState();
  

  if (!authState.isAuthenticated || authState.user?.id == null) {
      throw new AppError(
        ERROR_CODES.AUTH_REQUIRED,
        "يجب تسجيل الدخول لمزامنة السلة."
      );
  }

  if (!cartState.guestToken) {
    return [];
  }

  const userId = authState.user.id;
  const guestToken = cartState.guestToken;
  const pendingMerge = cartState.getOrCreatePendingMerge(userId);
  const mergeId = pendingMerge.mergeId;

  const key = `${userId}:${guestToken}:${mergeId}`;

  if (syncPromise?.key === key) {
    return syncPromise.promise;
  }

  if (
    cartState.syncError &&
    lastFailedAttempt?.key === key &&
    lastFailedAttempt.retryVersion === retryVersion
  ) {
    throw new Error(cartState.syncError);
  }

  const isCurrentOperation = () => {
    const currentAuth = useAuthStore.getState();
    const currentCart = useCartStore.getState();

    return (
      currentAuth.isAuthenticated &&
      currentAuth.user?.id === userId &&
      currentCart.guestToken === guestToken &&
      currentCart.pendingMerge?.mergeId === mergeId &&
      currentCart.pendingMerge?.userId === userId
    );
  };

  const promise = (async () => {
    try {
      useCartStore.getState().setSyncError(null);
      useCartStore.getState().setIsSyncing(true);

      const mergedCart = await cartService.mergeCart(
        { merge_id: mergeId },
        guestToken,
      );

      if (!isCurrentOperation()) {
        return mergedCart;
      }

      useCartStore.getState().completeGuestCartMerge();
      lastFailedAttempt = null;

      const selection = useCheckoutSelectionStore.getState();
      for (const item of mergedCart) {
        if (selection.isSelected(item.product_variant_id)) {
          selection.updateQuantity(item.product_variant_id, item.quantity);
        }
      }
      lastFailedAttempt = null;

      return mergedCart;
    } catch (error) {
      if (isCurrentOperation()) {
        const message = getErrorMessage(
          error,
          "تعذر مزامنة سلة المشتريات.",
        );

        lastFailedAttempt = { key, retryVersion };
        useCartStore.getState().setSyncError(message);
      }

      throw error;
    } finally {
      if (isCurrentOperation()) {
        useCartStore.getState().setIsSyncing(false);
      }

      if (syncPromise?.key === key) {
        syncPromise = null;
      }
    }
  })();

  syncPromise = { key, promise };

  return promise;
}