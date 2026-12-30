// /src/features/order/model/types/order.resource.ts
import type { City } from "@/features/city/model/types/city.types";
import type { TranslatedText } from "@/shared/types/types";
import type { OrderItem, OrderStatus } from "./order.types";
import type { Coupon } from "@/features/coupon/types/coupon.types";
import type { OrderPayment, OrderPaymentStatus } from "./order.payment.types";

// Customer
export interface OrderCustomer {
  name: string | null;
  phone_primary: string;
  phone_secondary: string | null;
  email: string | null;
  type: string | null;
}

// User
export interface OrderUser {
  id: number;
  name: string;
}

// Payment Attempt Status
export type PaymentAttemptStatus =
  | "pending"
  | "processing"
  | "requires_action"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "refunded";

// Payment Attempt
// order.resource.ts
export interface OrderPaymentAttempt {
  id: number | string;
  payment_gateway_id?: number | null;
  provider_payment_id?: string | null;
  can_resume?: boolean;
  is_manual_transfer?: boolean;
  whatsapp_number?: string | null;
  gateway?: string | null;
  gateway_slug?: string | null;
  amount: number | string;
  currency: string;
  status: string;
  failure_reason?: string | null;
  created_at?: string | null;
}

// Payment summary inside OrderResource (avoids colliding with shared OrderPayment)
export interface OrderResourcePayment extends Partial<OrderPayment> {
  status: OrderPaymentStatus;
  method?: string | null;
  payment_id?: string | null;
  attempts?: OrderPaymentAttempt[];
}

// Amounts
export interface OrderAmounts {
  sub_total: number;
  shipping_cost: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
}

// Shipping
export interface OrderShippingCourier {
  id: number;
  name: string | null;
  code: string;
  logo: string | null;
}

export interface OrderShipping {
  courier_id: number | null;
  courier?: OrderShippingCourier | null;
  address: string | null;
  address2?: string | null;
  tracking_number: string | null;
}

// Order relations
export interface OrderRelations<TText = TranslatedText | string> {
  customer: OrderCustomer;
  user?: OrderUser | null;
  payment: OrderResourcePayment;
  amounts: OrderAmounts;
  city: City<TText> | null;
  coupon?: Coupon | null;
  shipping: OrderShipping;
  items_count?: number;
  items?: OrderItem[];
}

// Order Resource
export interface OrderResource<TText = TranslatedText | string>
  extends OrderRelations<TText> {
  id: number;
  idempotency_key?: string | null;
  order_number: string;
  coupon_id: number | null;
  status: OrderStatus;
  notes: string | null;
  cancel_reason: string | null;
  created_at: string | null;
  updated_at: string | null;
}