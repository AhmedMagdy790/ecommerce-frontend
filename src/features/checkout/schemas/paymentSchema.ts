import { z } from "zod";

export const paymentSchema = z.object({
  payment_gateway_id: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((value) =>
      value === "" || value === null || value === undefined
        ? undefined
        : Number(value)
    )
    .pipe(z.number().int().positive().optional()),

  payment_method: z.string().optional(),
  payment_method_name: z.string().optional(),
  payment_gateway_slug: z.string().optional(),
  payment_fee: z.number().nonnegative().optional(),
  cod_fee: z.number().nonnegative().optional(),
  shipping_cost: z.number().nonnegative().optional(),

  notes: z
    .string()
    .trim()
    .max(500, "Notes cannot exceed 500 characters")
    .optional()
    .or(z.literal("")),
});

export type PaymentFormInput = z.input<typeof paymentSchema>;
export type PaymentFormValues = z.output<typeof paymentSchema>;