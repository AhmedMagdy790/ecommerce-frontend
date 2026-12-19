import { createFeatureStore } from "@/shared/store/createFeatureStore";
import orderServices from "../../api/orderService";
import { orderAdapter } from "../../adapters/order.adapter";
import { createOrderActions, type OrderCustomState } from "./order.actions";

import type { Order, OrderFilters, OrderStatus } from "../types/order.types";
import type { CreateOrderDto, UpdateOrderDto } from "../types/order.dto";
import type {
  OrderDeleteResponse,
  OrderListResponse,
  OrderSingleResponse,
} from "../types/order.api";
import type { TranslatedText } from "@/shared/types/types";
import { orderStatusHooks } from "./OrderStatusHooks";

export const useOrderStore = createFeatureStore<
  Order<TranslatedText>,
  CreateOrderDto,
  UpdateOrderDto,
  OrderFilters,
  OrderListResponse,
  OrderSingleResponse,
  OrderDeleteResponse,
  OrderSingleResponse,
  OrderListResponse,
  OrderSingleResponse,
  OrderDeleteResponse,
  OrderCustomState,
  OrderStatus
>({
  name: "OrderStore",
  service: orderServices,
  adapter: orderAdapter,
  defaultFilters: {
    page: 1,
    per_page: 15,
    search: "",
  },
  defaultSortBy: "created_at",
  customActions: createOrderActions,
  hooks: {
    onFetched: (response) => {
      const stats = orderAdapter.extractStats(response);
      orderStatusHooks.onFetched(stats);
    },
    onCreated: orderStatusHooks.onCreated,
    onDeleted: orderStatusHooks.onDeleted,
    onRestored: orderStatusHooks.onRestored,
  },
  toggle: {
    extractItem: orderAdapter.fromToggleResponse,
    getStatus: (item) => item.status,
    getNextStatus: (currentStatus) => currentStatus,
    setStatus: (item, status) => ({
      ...item,
      status,
    }),
    onChanged: (item, previousStatus) => {
      orderStatusHooks.onToggled(item, previousStatus);
    },
    errorMessage: "فشل تغيير حالة الطلب",
  },
});