import { orderApi } from "@/api/client";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";


interface PaymentGateway {
  id: number;
  name: string;
  slug: string;
  type: string;
  logo: string | null;
  icon_name?: string | null;
  extra_fees: number;
  description?: string | null;
}

interface PaymentGatewaysResponse {
  data?: {
    gateways: PaymentGateway[];
  };
}

interface RetryPaymentVariables {
  paymentGatewayId?: number;
}


export function useRetryOrderPayment(
  orderId: string | number,
  enabled = true
) {
  const queryClient = useQueryClient();

  const gatewaysQuery = useQuery({
    queryKey: ["orders", orderId, "payment-gateways"],
    queryFn: () =>
      orderApi.getPaymentGateways<PaymentGatewaysResponse>(orderId),
    enabled: enabled && !!orderId,
    staleTime: 0,
  });

  const retryMutation = useMutation({
    mutationFn: ({ paymentGatewayId }: RetryPaymentVariables) =>
      orderApi.retryPayment(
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
    onError: () => {
      void queryClient.invalidateQueries({
        queryKey: ["my-orders"],
      });
    },
  });

  return {
    gateways: gatewaysQuery.data?.data?.gateways ?? [],
    gatewaysLoading: gatewaysQuery.isLoading,
    gatewaysError: gatewaysQuery.error,

    retryPayment: retryMutation.mutate,
    retryPaymentAsync: retryMutation.mutateAsync,
    retryLoading: retryMutation.isPending,
    retryError: retryMutation.error,
  };
}