import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import type { CheckoutFormValues } from "../types/checkout";
import { storeApi } from "@/api/client";
import { mapCheckoutPayload } from "../adapters/checkoutAdapter";
import { useAuthModalStore } from "@/features/auth/model/store/useAuthModalStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";
import { getErrorMessage } from "@/shared/utils/handleServerError";
import { ensureGuestCartSynced } from "@/features/cart/services/cartSyncService";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";
import { isErrorCode } from "@/shared/errors/error.utils";

export function useCheckoutSubmit() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const submittingRef = useRef(false);
  const [idempotencyKey] = useState(() => crypto.randomUUID());

  const openLoginModal = useAuthModalStore(
    (state) => state.openLoginModal
  );

  const mutation = useMutation({
    mutationFn: async (formValues: CheckoutFormValues) => {
      const cartState = useCartStore.getState();

      if (cartState.guestToken) {
        const authState = useAuthStore.getState();
        const userId = authState.user?.id;

        if (!authState.isAuthenticated || userId == null) {
          throw new AppError(
            ERROR_CODES.AUTH_REQUIRED,
            "يجب تسجيل الدخول لإتمام الطلب."
          );
        }
                

        cartState.getOrCreatePendingMerge(userId);

        const retryVersion =
          useCartStore.getState().retryGuestCartSync;

        await ensureGuestCartSynced(retryVersion);

        // التأكد أن المزامنة انتهت فعلًا
        const updatedCartState = useCartStore.getState();

        if (
          updatedCartState.guestToken ||
          updatedCartState.pendingMerge
        ) {
          throw new Error(
            updatedCartState.syncError ||
              "تعذرت مزامنة السلة. حاول مرة أخرى."
          );
        }

        await queryClient.invalidateQueries({
          queryKey: ["cart", "user", userId],
        });
      }

      const payload = mapCheckoutPayload(
        formValues,
        idempotencyKey
      );

      const response = await storeApi.submitCheckout(payload, {
        headers: {
          "X-Idempotency-Key": idempotencyKey,
        },
      });

      const data = response.data;

      if (!data?.order?.id) {
        throw new Error(
          "Order was created but its ID was not returned."
        );
      }

      return data;
    },

    onSuccess: ({ order, payment }) => {
      if (payment?.requiresRedirect && payment.redirectUrl) {
        // ما تمسحش هنا: الدفع لسه ما اتأكدش
        window.location.href = payment.redirectUrl;
        return;
      }

      navigate(`/order/success/${order.id}`, { replace: true });
    },

    onError: (error) => {
      if (isErrorCode(error, ERROR_CODES.AUTH_REQUIRED)) {
        openLoginModal();
      }
    },
  });

  const submit = (formValues: CheckoutFormValues) => {
    if (submittingRef.current || mutation.isPending) {
      return;
    }

    submittingRef.current = true;

    mutation.mutate(formValues, {
      onSettled: () => {
        submittingRef.current = false;
      },
    });
  };

  return {
    submit,
    loading: mutation.isPending,
    isSubmitting: mutation.isPending,
    error: mutation.error
      ? getErrorMessage(
          mutation.error,
          "حدث خطأ أثناء إتمام الطلب. يرجى المحاولة مرة أخرى."
        )
      : null,
    reset: mutation.reset,
  };
}