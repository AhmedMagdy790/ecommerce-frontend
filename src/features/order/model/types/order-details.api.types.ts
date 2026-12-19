import type { OrderPayment } from "./order.payment.types";

export interface OrderDetailsApi {
  id: number;
  order_number: string | null;
  coupon_id: number | null;

  customer: {
    name: string | null;
    phone_primary: string | null;
    phone_secondary: string | null;
    email: string | null;
    type: string | null;
  };

  user?: {
    id: string | number;
    name: string;
  } | null;

  status: string;
  payment_status: string;

  payment?: OrderPayment | null;

  amounts: {
    sub_total: number;
    shipping_cost: number;
    discount_amount: number;
    total_amount: number;
    currency: string | null;
    is_shipping_free: boolean;
  };

  city?: {
    id: number;
    name: string;
    city_code: string;
    is_active: boolean;
  } | null;

  shipping: {
    courier_id: number | null;
    courier?: {
      id: number;
      name: string;
      code: string;
      logo: string | null;
      tracking_url: string | null;
    } | null;
    address: string | null;
    tracking_number: string | null;
  };

  items_count?: number;

  notes: string | null;
  cancel_reason: string | null;

  created_at: string | null;
  updated_at: string | null;

  items: OrderDetailsApiItem[];
}

export interface OrderDetailsApiItem {
  id: number;
  product_variant_id: number;
  name: string;
  quantity: number;
  price: number;
  total: number;
  weight: number | null;
  height: number | null;
  width: number | null;
  length: number | null;
  image: string | null;

  variant?: {
    sku?: string | null;
    stock?: number | null;
    attributes?: {
      size?: string | null;
      color?: string | null;
    } | null;
  } | null;
}