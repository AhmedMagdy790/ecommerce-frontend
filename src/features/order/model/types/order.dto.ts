// src/features/order/model/types/order.dto.ts
import type { z } from "zod";

import type {
  orderSchema,
  updateOrderSchema,
  updateOrderStatusSchema,
  updateOrderPaymentStatusSchema,
} from "../schema/orderSchema";

export type OrderFormData = z.infer<typeof orderSchema>;
export type OrderFormInput = z.input<typeof orderSchema>;

export type CreateOrderDto = OrderFormData;

export type UpdateOrderDto = z.infer<typeof updateOrderSchema>;

export type UpdateOrderStatusDto = z.infer<
  typeof updateOrderStatusSchema
>;

export type UpdateOrderPaymentStatusDto = z.infer<
  typeof updateOrderPaymentStatusSchema
>;