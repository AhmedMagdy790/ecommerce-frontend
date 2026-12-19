import type { Order, OrderItem, OrderStatus } from "@/features/order/model/types/order.types";
import type { OrderPayment } from "@/features/order/model/types/order.payment.types";
import type {
  OrderDetailsApi,
  OrderDetailsApiItem,
} from "@/features/order/model/types/order-details.api.types";
import { normalizeOrderPayment } from "./normalizeOrderPayment";


export interface MappedOrderViewModel {
  id: string | number;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: string;
  paymentMethod: string;
  payment: OrderPayment | null;
  shippingAddress: string;
  cityName: string;
  courierName: string | null;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string;
  subTotal: number;
  shippingCost: number;
  isShippingFree: boolean;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  createdAt: string;
  trackingNumber: string | null;
  notes: string | null;
  cancelReason: string | null;
  items: OrderItem[];
  itemsCount: number;
}

function toSafeNumber(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}




export function mapOrderToViewModel(
  order: OrderDetailsApi | Order<string>,
): MappedOrderViewModel {
  const amounts = order?.amounts as
    | (Order<string>["amounts"] & { is_shipping_free?: boolean })
    | undefined;
  const orderWithPaymentStatus = order as OrderDetailsApi & {
    payment_status?: string;
  };

  const shipping = order?.shipping;
  const courier = shipping?.courier;
  const customer = order?.customer;

  const cityName = typeof order?.city?.name === "string" ? order.city.name : "";
  const rawItems = (order?.items ?? []) as Array<OrderDetailsApiItem | OrderItem>;

  const shippingCost = toSafeNumber(amounts?.shipping_cost, 0);
  const isShippingFree = Boolean(amounts?.is_shipping_free);

  const items: OrderItem[] = rawItems.map((item) => {
    const apiItem = item as OrderDetailsApiItem;
    const quantity = toSafeNumber(item.quantity, 0);
    const price = toSafeNumber(item.price, 0);
    const attributes = apiItem.variant?.attributes;

    return {
      id: item.id,
      product_variant_id: item.product_variant_id,
      name: item.name || `منتج رقم #${item.product_variant_id}`,
      quantity,
      price,
      weight: item.weight != null ? toSafeNumber(item.weight) : undefined,
      total:
        item.total != null
          ? toSafeNumber(item.total, price * quantity)
          : price * quantity,
      height: item.height ?? null,
      width: item.width ?? null,
      length: item.length ?? null,
      sku: apiItem.variant?.sku ?? undefined,
      size: attributes?.size ?? undefined,
      color: attributes?.color ?? undefined,
      image: apiItem.image ?? null,
    };
  });


  const normalizedPayment = normalizeOrderPayment(order?.payment);

  return {
    id: order?.id ?? "",
    orderNumber: order?.order_number ?? "",
    status: (order?.status as OrderStatus) ?? "pending",
    paymentStatus:
      orderWithPaymentStatus?.payment_status ??
      normalizedPayment?.status ??
      "unpaid",
    paymentMethod:
      normalizedPayment?.gateway_name ||
      normalizedPayment?.gateway_slug ||
      "—",
    payment: normalizedPayment,
    shippingAddress: shipping?.address ?? "-",
    cityName,
    courierName: typeof courier?.name === "string" ? courier.name : null,
    customerName: customer?.name ?? "-",
    customerEmail: customer?.email ?? null,
    customerPhone: customer?.phone_primary ?? "",
    subTotal: toSafeNumber(amounts?.sub_total, 0),
    shippingCost,
    discountAmount: toSafeNumber(amounts?.discount_amount, 0),
    isShippingFree,
    totalAmount: toSafeNumber(amounts?.total_amount, 0),
    currency: amounts?.currency || "EGP",
    createdAt: order?.created_at ?? "",
    trackingNumber: shipping?.tracking_number ?? null,
    notes: order?.notes ?? null,
    cancelReason: order?.cancel_reason ?? null,
    items,
    itemsCount: order?.items_count ?? items.length,
  };
}