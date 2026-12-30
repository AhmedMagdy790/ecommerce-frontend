// /src/features/order/model/types/order.payment.ts
export type OrderPaymentType = "online" | "offline" | "transfer";

export const ORDER_PAYMENT_STATUSES = [
  "unpaid",
  "paid",
  "failed",
  "partially_refunded",
  "refunded",
] as const;

export type OrderPaymentStatus = (typeof ORDER_PAYMENT_STATUSES)[number];

export type OrderTransferDetails = {
  wallet_number: string | null;
  ipa: string | null;
  account_name: string | null;
  whatsapp_number: string | null;
  instructions: string | null;
};

export interface OrderPayment {
  gateway_name: string | null;
  gateway_slug: string | null;
  type: OrderPaymentType | null;
  status: OrderPaymentStatus;
  amount: number;
  currency: string;
  transfer_details: OrderTransferDetails | null;
}