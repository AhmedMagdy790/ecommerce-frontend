import type {
  OrderPayment,
  OrderPaymentStatus,
  OrderPaymentType,
  OrderTransferDetails,
} from "@/features/order/model/types/order.payment.types";

type RawOrderPayment = {
  gateway_name?: string | null;
  gateway_slug?: string | null;
  method?: string | null;
  type?: OrderPaymentType | string | null;
  status?: OrderPaymentStatus | string | null;
  amount?: number | string | null;
  currency?: string | null;
  transfer_details?: Partial<OrderTransferDetails> | null;
};

const VALID_PAYMENT_TYPES = new Set<OrderPaymentType>([
  "online",
  "offline",
  "transfer",
]);

const VALID_PAYMENT_STATUSES = new Set<OrderPaymentStatus>([
  "pending",
  "paid",
  "failed",
  "cancelled",
]);

function toSafeNumber(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function normalizePaymentType(
  type: RawOrderPayment["type"],
): OrderPaymentType | null {
  if (!type) return null;
  const normalized = String(type).toLowerCase() as OrderPaymentType;
  return VALID_PAYMENT_TYPES.has(normalized) ? normalized : null;
}

function normalizePaymentStatus(
  status: RawOrderPayment["status"],
): OrderPaymentStatus {
  if (!status) return "pending";
  const normalized = String(status).toLowerCase() as OrderPaymentStatus;
  return VALID_PAYMENT_STATUSES.has(normalized) ? normalized : "pending";
}

function normalizeTransferDetails(
  details: RawOrderPayment["transfer_details"],
): OrderTransferDetails | null {
  if (!details) return null;

  return {
    wallet_number: details.wallet_number ?? null,
    ipa: details.ipa ?? null,
    account_name: details.account_name ?? null,
    whatsapp_number: details.whatsapp_number ?? null,
    instructions: details.instructions ?? null,
  };
}

export function normalizeOrderPayment(
  payment: RawOrderPayment | null | undefined,
  fallbackCurrency = "EGP",
): OrderPayment | null {
  if (!payment) return null;

  const gatewayName =
    typeof payment.gateway_name === "string" && payment.gateway_name.trim()
      ? payment.gateway_name
      : payment.method ?? null;

  return {
    gateway_name: gatewayName,
    gateway_slug: payment.gateway_slug ?? null,
    type: normalizePaymentType(payment.type),
    status: normalizePaymentStatus(payment.status),
    amount: toSafeNumber(payment.amount, 0),
    currency: payment.currency || fallbackCurrency,
    transfer_details: normalizeTransferDetails(payment.transfer_details),
  };
}