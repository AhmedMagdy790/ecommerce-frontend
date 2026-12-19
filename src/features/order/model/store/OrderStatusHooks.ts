// src/features/order/store/orderStatus.ts
import { createEntityStatsStore } from "@/shared/store/createEntityStatsStore";
import type { Order, OrderStatsData, OrderStatus } from "../types/order.types";
import type { TranslatedText } from "@/shared/types/types";

export const orderStatsStore = createEntityStatsStore<OrderStatsData>();

const statusToStatsKey = (
  status: OrderStatus
): keyof OrderStatsData | null => {
  switch (status) {
    case "pending":
    case "processing":
    case "shipped":
    case "cancelled":
      return status;

    case "delivered":
      return "completed";

    case "refunded":
      return "returned";

    case "confirmed":

      return null;

    default:
      return null;
  }
};

export const orderStatusHooks = {
  onFetched: (stats: OrderStatsData | null | undefined) => {
    if (!stats) return;
    orderStatsStore.getState().setStats(stats);
  },

  onCreated: (item: Order<TranslatedText>) => {
    const store = orderStatsStore.getState();

    store.increment("total");

    const key = statusToStatsKey(item.status);
    if (key) store.increment(key);
  },

  onDeleted: (_id: number | string, previousItem?: Order<TranslatedText>) => {
    if (!previousItem) return;

    const store = orderStatsStore.getState();

    store.decrement("total");
    store.increment("trashed");

    const key = statusToStatsKey(previousItem.status);
    if (key) store.decrement(key);
  },

  onRestored: (item: Order<TranslatedText>) => {
    const store = orderStatsStore.getState();

    store.increment("total");
    store.decrement("trashed");

    const key = statusToStatsKey(item.status);
    if (key) store.increment(key);
  },

  onToggled: (
    item: Order<TranslatedText>,
    previousStatus: OrderStatus
  ) => {
    const store = orderStatsStore.getState();

    const previousKey = statusToStatsKey(previousStatus);
    const currentKey = statusToStatsKey(item.status);

    if (previousKey) store.decrement(previousKey);
    if (currentKey) store.increment(currentKey);
  },

  onStatusChanged: (
    item: Order<TranslatedText>,
    previousStatus: OrderStatus
  ) => {
    const store = orderStatsStore.getState();

    const previousKey = statusToStatsKey(previousStatus);
    const currentKey = statusToStatsKey(item.status);

    if (previousKey) store.decrement(previousKey);
    if (currentKey) store.increment(currentKey);
  },
};