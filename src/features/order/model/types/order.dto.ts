import type { z } from "zod";
import type { orderSchema } from "../schema/orderSchema";

export type CreateOrderDto = z.infer<typeof orderSchema>;

export type UpdateOrderDto = Partial<CreateOrderDto>;