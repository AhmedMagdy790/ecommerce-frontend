import { z } from 'zod';

export const shippingSchema = z.object({
  shipping_rate_id: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((value) =>
      value === "" || value === null || value === undefined
        ? undefined
        : Number(value)
    )
    .pipe(
      z.number({ message: "يجب اختيار طريقة الشحن" }).positive(
        "يجب اختيار طريقة الشحن"
      )
  ),
  shipping_method_name: z.string().optional(),
  currency: z.string().optional(),
});

export type ShippingFormValues = z.infer<typeof shippingSchema>;