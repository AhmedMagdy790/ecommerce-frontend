import { z } from 'zod';

export const shippingSchema = z.object({
  shipping_rate_id: z.preprocess(
    (value) => value === "" || value == null ? undefined : Number(value),
    z.number().positive("يجب اختيار طريقة الشحن")
  ),
});

export type ShippingFormValues = z.infer<typeof shippingSchema>;