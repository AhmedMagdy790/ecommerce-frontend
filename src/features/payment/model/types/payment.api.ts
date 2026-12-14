// src/features/payment/model/types/payment.api.ts
import type { PaginationMeta, SuccessApiResponse } from "@/shared/types/api.types";
import type { PaymentGateway, PaymentGatewayStats } from "./payment.types";
import type { TranslatedText } from "@/shared/types/types";


export type PaymentGatewayListResponse = SuccessApiResponse<{
    items: PaymentGateway<TranslatedText>[];
      pagination: PaginationMeta;
    stats: PaymentGatewayStats;
}>;
export type PaymentGatewaySingleResponse = SuccessApiResponse<{ gateway: PaymentGateway<TranslatedText> }>;
export type PaymentGatewayDeleteResponse = SuccessApiResponse<null>;