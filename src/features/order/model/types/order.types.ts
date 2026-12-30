// /src/features/order/model/types/order.types.ts
import type { TranslatedText } from "@/shared/types/types";
import type { OrderResource } from "./order.resource";
import type { PaginationFilters } from "@/shared/types/pagination";
import type { OrderPaymentStatus } from "./order.payment.types";

export type {
  OrderAmounts,
  OrderCustomer,
  OrderShipping,
  CustomerType,
} from "@/shared/types/order.shared.types";


export const OrderStatus = {
  PENDING: "pending",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  RETURNED: "returned",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const ORDER_STATUSES = Object.values(OrderStatus) as [
  OrderStatus,
  ...OrderStatus[],
];

export const OrderShippingStatus = {
  UNSHIPPED: "unshipped",
  PACKING: "packing",
  SHIPPED: "shipped",
  IN_TRANSIT: "in_transit",
  DELIVERED: "delivered",
  RETURNED: "returned",
  FAILED: "failed",
} as const;

export type OrderShippingStatus =
  (typeof OrderShippingStatus)[keyof typeof OrderShippingStatus];

export interface OrderItem {
  id: number;
  product_variant_id: number;
  name?: string | null;
  quantity: number;
  price: number;
  image: string | null;
  total: number;
  weight?: number;
  height: number | null;
  width: number | null;
  length: number | null;
}

export interface Order<TText = TranslatedText | string>
  extends OrderResource<TText> {
  deleted_at?: string | null;
}

export type OrderStatsData = {
  total: number;
  pending: number;
  processing: number;
  shipped: number;
  completed: number;
  cancelled: number;
  returned: number;
  trashed?: number;
};


export type OrderStatsProps = {
  stats: OrderStatsData;
};

export interface OrderFilters extends PaginationFilters {
  search?: string;
  status?: OrderStatus | "" | "trashed";
  shipping_status?: OrderShippingStatus | "";
  payment_status?: OrderPaymentStatus | "";
  payment_method?: string;
  city_id?: number | "";
  shipping_courier_id?: number | "";
  customer_type?: string;
  user_id?: number;
}