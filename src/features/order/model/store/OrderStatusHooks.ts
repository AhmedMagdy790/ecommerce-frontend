// src/features/order/store/orderStatus.ts
import { createEntityStatsStore } from "@/shared/store/createEntityStatsStore";
import type { Order, OrderStatsData, OrderStatus } from "../types/order.types";
import type { TranslatedText } from "@/shared/types/types";

export const orderStatsStore = createEntityStatsStore<OrderStatsData>();

const STATUS_TO_STATS_KEY: Record<string, keyof OrderStatsData> = {
  pending: "pending",
  processing: "processing",
  shipped: "shipped",
  cancelled: "cancelled",
  completed: "completed",
  delivered: "completed",
  refunded: "returned",
  returned: "returned",
};

const statusToStatsKey = (
  status: OrderStatus | string
): keyof OrderStatsData | null => {
  const normalized = String(status).trim().toLowerCase();
  return STATUS_TO_STATS_KEY[normalized] ?? null;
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