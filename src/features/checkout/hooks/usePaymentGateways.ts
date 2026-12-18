import { useQuery } from "@tanstack/react-query";

import { paymentService } from "@/services/paymentService";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export function usePaymentGateways(countryId: number | null) {
  const query = useQuery({
    queryKey: ["payment-gateways", countryId],
    queryFn: () =>
      paymentService.getPaymentGateways(Number(countryId)),
    enabled: countryId != null,
    staleTime: 5 * 60 * 1000,
  });

  return {
    gateways: countryId == null ? [] : query.data ?? [],
    loading: countryId != null && query.isLoading,
    error: countryId == null
      ? null
      :  query.error
        ? getErrorMessage(query.error, "حدث خطاء ما")
        : null,
  };
}