import type { TranslatedText } from "@/shared/types/types";
import type {
  OrderPaymentStatus,
} from "@/shared/types/order.shared.types";
import type { OrderResource } from "./order.resource";
import type { PaginationFilters } from "@/shared/types/pagination";

export type {
  OrderAmounts,
  OrderCustomer,
  OrderPaymentStatus,
  OrderShipping,
  CustomerType,
} from "@/shared/types/order.shared.types";

export const OrderStatus = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
} as const;

export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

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
  payment_status?: OrderPaymentStatus | "";
  payment_method?: string;
  city_id?: number | "";
  shipping_courier_id?: number | "";
  customer_type?: string;
  user_id?: number;
}