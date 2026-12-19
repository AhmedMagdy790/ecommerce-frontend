export type OrderPaymentType = "online" | "offline" | "transfer";

export type OrderPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled";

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