// src/features/payment/dashboard/hooks/usePaymentGatewayPage.ts

import type { TranslatedText } from "@/shared/types/types";
import { usePaymentGatewayActions } from "./usePaymentGatewayActions";
import { usePaymentGatewayTable } from "./usePaymentGatewayTable";
import { useModal } from "@/shared/hooks/useModal";
import type { PaymentGateway } from "../model/types/payment.types";

export function usePaymentGatewayPage() {
  const table = usePaymentGatewayTable();
  const modal = useModal<PaymentGateway<TranslatedText>>();

  const actions = usePaymentGatewayActions(table.showTrashed);

  return {
    ...table,
    ...modal,
    ...actions,
  };
}