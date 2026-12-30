import {
  ORDER_PAYMENT_STATUSES,
  type OrderPaymentStatus,
} from "@/features/order/model/types/order.payment.types";

import type {
  OrderAmountsDto,
  OrderListItemDto,
  OrderPaymentDto,
} from "@/features/order/model/types/order.read.dto";
import type { Order } from "@/features/order/model/types/order.types";


const ALLOWED_PAYMENT_STATUS_SET = new Set<OrderPaymentStatus>(
  ORDER_PAYMENT_STATUSES
);

const normalizePaymentStatus = (value: unknown): OrderPaymentStatus => {
  if (typeof value !== "string") {
    return "unpaid";
  }

  const normalized = value.trim().toLowerCase();

  if (normalized === "pending") {
    return "unpaid";
  }

  if (normalized === "cancelled") {
    return "failed";
  }

  return ALLOWED_PAYMENT_STATUS_SET.has(normalized as OrderPaymentStatus)
    ? (normalized as OrderPaymentStatus)
    : "unpaid";
};

const normalizePayment = (
  payment?: OrderListItemDto["payment"]
): Order<string>["payment"] => {
  const source: OrderPaymentDto = payment ?? {};
  const status = normalizePaymentStatus(source.status);

  return {
    status,
    method: source.method ?? "",
    attempts: source.attempts ?? [],
  };
};

const normalizeAmounts = (
  amounts?: OrderListItemDto["amounts"]
): Order<string>["amounts"] => {
  const source: OrderAmountsDto = amounts ?? {};
  return {
    sub_total: source.sub_total ?? 0,
    shipping_cost: source.shipping_cost ?? 0,
    discount_amount: source.discount_amount ?? 0,
    total_amount: source.total_amount ?? 0,
    currency: source.currency ?? "EGP",
  };
};

export const toOrderEntity = (dto: OrderListItemDto): Order<string> => {
  const items = dto.items ?? [];

  return {
    ...dto,
    idempotency_key: null,
    coupon: null,
    payment: normalizePayment(dto.payment),
    amounts: normalizeAmounts(dto.amounts),
    items,
    items_count: dto.items_count ?? items.length,
  };
};

export const toOrderEntityList = (dtos: OrderListItemDto[]): Order<string>[] => {
  return dtos.map(toOrderEntity);
};