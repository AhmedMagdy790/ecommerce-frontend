import { orderApi } from "@/api/client";
import { useMutation } from "@tanstack/react-query";

interface RetryPaymentVariables {
  orderId: string | number;
  paymentGatewayId?: number;
}

interface RetryPaymentResponse {
  data?: {
    payment?: {
      checkout_url?: string | null;
    };
  };
}

export function useRetryOrderPayment() {
  return useMutation({
    mutationFn: ({ orderId, paymentGatewayId }: RetryPaymentVariables) =>
      orderApi.retryPayment<RetryPaymentResponse>(
        orderId,
        paymentGatewayId === undefined
          ? {}
          : { payment_gateway_id: paymentGatewayId },
      ),

    onSuccess: (response) => {
      const checkoutUrl = response?.data?.payment?.checkout_url;

      if (checkoutUrl) {
        window.location.assign(checkoutUrl);
      }
    },
  });
}