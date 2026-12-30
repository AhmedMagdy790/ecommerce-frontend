import type { Order, OrderStatus } from "./order.types";
import type { OrderPaymentAttempt, OrderResourcePayment } from "./order.resource";
import type { City } from "@/features/city/model/types/city.types";

export interface OrderPaymentDto
  extends Omit<Partial<OrderResourcePayment>, "status" | "method" | "attempts"> {
  status?: OrderResourcePayment["status"] | (string & {}) | null;
  method?: string | null;
  attempts?: OrderPaymentAttempt[] | null;
}

export interface OrderAmountsDto {
  sub_total?: number;
  shipping_cost?: number;
  discount_amount?: number;
  total_amount?: number;
  currency?: string;
}

export interface OrderListItemDto {
  id: number;
  order_number: string;
  coupon_id: number | null;
  status: OrderStatus;
  customer: Order<string>["customer"];
  payment?: OrderPaymentDto | null;
  amounts?: OrderAmountsDto | null;
  shipping: Order<string>["shipping"];
  city: City<string> | null;
  items?: Order<string>["items"];
  items_count?: number;
  notes: string | null;
  cancel_reason: string | null;
  created_at: string | null;
  updated_at: string | null;
}