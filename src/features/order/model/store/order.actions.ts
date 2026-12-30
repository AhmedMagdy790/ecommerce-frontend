// src/features/order/store/order.actions.ts

import { createCustomActions } from "@/shared/store/createCustomActions";
import type { Order, OrderFilters } from "../types/order.types";
import { orderStatusHooks } from "./OrderStatusHooks";
import orderServices from "../../api/orderService";
import type { EntityId } from "@/shared/store/createToggleStore";
import type { CombinedFeatureState } from "@/shared/store/createFeatureStore";
import type {
  CreateOrderDto,
  UpdateOrderDto,
  UpdateOrderPaymentStatusDto,
  UpdateOrderStatusDto,
} from "../types/order.dto";
import type { TranslatedText } from "@/shared/types/types";

export interface OrderStatusState {
  isUpdatingStatus: boolean;
  statusUpdateError: string | null;
  updatingStatusId: EntityId | null;

  isUpdatingPayment: boolean;
  paymentUpdateError: string | null;
  updatingPaymentId: EntityId | null;
}

export interface OrderStatusActions {
  updateOrderStatus(
    id: EntityId,
    payload: UpdateOrderStatusDto,
  ): Promise<void>;

  updatePaymentStatus(
    id: EntityId,
    paymentStatus: UpdateOrderPaymentStatusDto,
  ): Promise<void>;
}

export type OrderCustomState = OrderStatusState & OrderStatusActions;

type OrderStoreState = CombinedFeatureState<
  Order<TranslatedText>,
  CreateOrderDto,
  UpdateOrderDto,
  OrderFilters
> &
  OrderCustomState;

type OrderItem = Order<TranslatedText>;

function cloneOrdersSnapshot<T>(value: T): T {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

function applyOrderPatch(
  draft: OrderStoreState,
  orderId: EntityId,
  patcher: (item: OrderItem) => OrderItem,
) {
  const index = draft.items.findIndex(
    (item) => String(item.id) === String(orderId),
  );

  if (index !== -1) {
    draft.items[index] = patcher(draft.items[index]);
  }

  if (draft.selectedItem && String(draft.selectedItem.id) === String(orderId)) {
    draft.selectedItem = patcher(draft.selectedItem);
  }
}

function mergeUpdatedOrder(
  targetOrder: OrderItem,
  updatedOrder: Partial<OrderItem> | null | undefined,
  fallbackPatch: (item: OrderItem) => OrderItem,
): OrderItem {
  if (!updatedOrder) {
    return fallbackPatch(targetOrder);
  }

  return {
    ...targetOrder,
    ...updatedOrder,
    payment: {
      ...targetOrder.payment,
      ...(updatedOrder.payment ?? {}),
      status: updatedOrder.payment?.status ?? fallbackPatch(targetOrder).payment.status,
    },
  };
}

export const createOrderActions =
  createCustomActions<OrderStoreState, OrderCustomState>(({ set, get }) => ({
    isUpdatingStatus: false,
    statusUpdateError: null,
    updatingStatusId: null,

    isUpdatingPayment: false,
    paymentUpdateError: null,
    updatingPaymentId: null,

    async updateOrderStatus(id, payload) {
      const state = get();
      const previousItems = cloneOrdersSnapshot(state.items);
      const previousSelected = state.selectedItem
        ? cloneOrdersSnapshot(state.selectedItem)
        : null;

      const targetOrder = state.items.find(
        (item) => String(item.id) === String(id),
      );

      if (!targetOrder) {
        const message = "Order not found";
        set((draft) => {
          draft.statusUpdateError = message;
        });
        throw new Error(message);
      }

      const previousStatus = targetOrder.status;
      const nextStatus = payload.status;

      if (previousStatus === nextStatus) return;

      const applyOptimisticStatus = (item: OrderItem): OrderItem => ({
        ...item,
        status: nextStatus,
      });

      set((draft) => {
        draft.isUpdatingStatus = true;
        draft.updatingStatusId = id;
        draft.statusUpdateError = null;
        applyOrderPatch(draft, id, applyOptimisticStatus);
      });

      try {
        const response = await orderServices.updateStatus(id, payload);
        const finalOrder = mergeUpdatedOrder(
          targetOrder,
          response?.data?.order,
          applyOptimisticStatus,
        );

        set((draft) => {
          draft.isUpdatingStatus = false;
          draft.updatingStatusId = null;
          applyOrderPatch(draft, finalOrder.id, (item) => ({
            ...item,
            ...finalOrder,
          }));
        });

        orderStatusHooks.onStatusChanged(finalOrder, previousStatus);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to update order status";

        set((draft) => {
          draft.items = previousItems;
          draft.selectedItem = previousSelected;
          draft.isUpdatingStatus = false;
          draft.updatingStatusId = null;
          draft.statusUpdateError = message;
        });

        throw error instanceof Error ? error : new Error(message);
      }
    },

    async updatePaymentStatus(id, paymentStatus) {
      const state = get();
      const previousItems = cloneOrdersSnapshot(state.items);
      const previousSelected = state.selectedItem
        ? cloneOrdersSnapshot(state.selectedItem)
        : null;

      const targetOrder = state.items.find(
        (item) => String(item.id) === String(id),
      );

      if (!targetOrder) {
        const message = "Order not found";
        set((draft) => {
          draft.paymentUpdateError = message;
        });
        throw new Error(message);
      }

      const nextPaymentStatus = paymentStatus.payment_status;
      const previousPaymentStatus = targetOrder.payment?.status;

      if (previousPaymentStatus === nextPaymentStatus) return;

      const applyOptimisticPayment = (item: OrderItem): OrderItem => ({
        ...item,
        payment: {
          ...item.payment,
          status: nextPaymentStatus,
        },
      });

      set((draft) => {
        draft.isUpdatingPayment = true;
        draft.updatingPaymentId = id;
        draft.paymentUpdateError = null;
        applyOrderPatch(draft, id, applyOptimisticPayment);
      });

      try {
        const response = await orderServices.updatePaymentStatus(id, paymentStatus);
        const finalOrder = mergeUpdatedOrder(
          targetOrder,
          response?.data?.order,
          applyOptimisticPayment,
        );

        set((draft) => {
          draft.isUpdatingPayment = false;
          draft.updatingPaymentId = null;
          applyOrderPatch(draft, finalOrder.id, (item) => ({
            ...item,
            ...finalOrder,
          }));
        });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to update payment status";

        set((draft) => {
          draft.items = previousItems;
          draft.selectedItem = previousSelected;
          draft.isUpdatingPayment = false;
          draft.updatingPaymentId = null;
          draft.paymentUpdateError = message;
        });

        throw error instanceof Error ? error : new Error(message);
      }
    },
  }));