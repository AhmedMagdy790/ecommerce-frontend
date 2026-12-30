import { z } from "zod";
import { ORDER_STATUSES } from "../types/order.types";
import { ORDER_PAYMENT_STATUSES } from "../types/order.payment.types";

// Create Order
export const orderItemSchema = z.object({
  product_variant_id: z.number({ error: "معرف المنتج مطلوب" }),
  quantity: z.number().min(1, "الكمية يجب أن تكون على الأقل 1"),
});

const optionalEmailSchema = z.preprocess(
  (val) => (val === "" ? null : val),
  z.string().email("البريد الإلكتروني غير صالح").nullable().optional()
);

export const orderSchema = z.object({
  user_id: z.number().nullable().optional(),
  customer_name: z.string().min(2, "اسم العميل مطلوب"),
  phone_primary: z.string().min(10, "رقم الهاتف الرئيسي مطلوب"),
  phone_secondary: z.string().nullable().optional(),
  customer_email: optionalEmailSchema,

  shipping_address: z.string().min(3, "العنوان التفصيلي مطلوب"),
  shipping_address2: z.string().nullable().optional(),
  city_id: z.number({ error: "المدينة مطلوبة" }),

  shipping_rate_id: z.number({ error: "سعر وطريقة الشحن مطلوبة" }),
  payment_gateway_id: z.number({ error: "بوابة الدفع مطلوبة" }),

  coupon_code: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  idempotency_key: z.string().uuid("مفتاح التكرار غير صالح"),

  items: z.array(orderItemSchema).min(1, "يجب أن يحتوي الطلب على عنصر واحد على الأقل"),
});

export type OrderFormData = z.infer<typeof orderSchema>;
export type OrderFormInput = z.input<typeof orderSchema>;
export type CreateOrderDto = OrderFormData;

// Update Order
export const updateOrderSchema = orderSchema.partial().omit({
  idempotency_key: true,
  items: true,
});

export type UpdateOrderDto = z.infer<typeof updateOrderSchema>;

// Update Order Status
export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().max(500).nullable().optional(),
});

// Update Payment Status
export const updateOrderPaymentStatusSchema = z.object({
  payment_status: z.enum(ORDER_PAYMENT_STATUSES),
});