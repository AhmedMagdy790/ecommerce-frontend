import type { Order, OrderStatus } from "@/features/order/model/types/order.types";
import type { OrderPaymentAttempt } from "../../model/types/order.resource";

interface RawOrder {
  id: number;
  order_number: string;
  coupon_id: number | null;
  status: OrderStatus;

  customer: Order<string>["customer"];

  payment: {
    status: string;
    method: string;
    attempts?: OrderPaymentAttempt[];
  };

  amounts: {
    sub_total: number;
    shipping_cost: number;
    discount_amount: number;
    total_amount: number;
    currency: string;
  };

  shipping: Order<string>["shipping"];

  city: Order<string>["city"];

  items?: Order<string>["items"];
  items_count?: number;

  notes: string | null;
  cancel_reason: string | null;
  created_at: string | null;
  updated_at: string | null;
}

// mapOrderData.ts
export const mapOrderData = (raw: RawOrder): Order<string> => {
  const payment = raw.payment ?? {
    status: "unknown",
    method: "",
    attempts: [],
  };

  const amounts = raw.amounts ?? {
    sub_total: 0,
    shipping_cost: 0,
    discount_amount: 0,
    total_amount: 0,
    currency: "EGP",
  };

  return {
    ...raw,

    idempotency_key: null,
    coupon: null,

    payment: {
      ...payment,
      attempts: payment.attempts ?? [],
    },

    amounts,

    items: raw.items ?? [],
    items_count: raw.items_count ?? raw.items?.length ?? 0,
  };
};
export const mapOrdersList = (rawList: RawOrder[]): Order<string>[] => {
  return rawList.map(mapOrderData);
};