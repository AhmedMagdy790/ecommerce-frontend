import { storeApi } from "@/api/client";
import type { PaymentGateway } from "@/features/payment/model/types/payment.types";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";

export const paymentService = {
  async getPaymentGateways(
    countryId: number,
  ): Promise<PaymentGateway<string>[]> {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;

    const guestToken = isAuthenticated
      ? null
      : useCartStore.getState().getOrCreateGuestToken();

    const response = await storeApi.getPaymentGateways<{
      data: { gateways: PaymentGateway<string>[] };
    }>(
      { country_id: countryId },
      {
        headers: {
          ...(guestToken && {
            "X-Guest-Cart-Token": guestToken,
          }),
        },
      },
    );

    return response.data.gateways;
  },
};