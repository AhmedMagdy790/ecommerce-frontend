import { createTranslatedSchema } from "@/shared/utils/schemas";
import { z } from "zod";

export const paymentGatewaySchema = z.object({
  name: createTranslatedSchema(),
  slug: z.string().min(1, "معرّف البوابة (Slug) مطلوب"),
  type: z.string().min(1, "نوع بوابة الدفع مطلوب"),
  description: createTranslatedSchema().nullable().optional(),
  credentials: z.object({
    wallet_number: z.string().optional().nullable(),
    account_name: z.string().optional().nullable(),
    whatsapp_number: z.string().optional().nullable(),
    ipa: z.string().optional().nullable(),

    public_key: z.string().optional().nullable(),
    secret_key: z.string().optional().nullable(),

    instructions: createTranslatedSchema().nullable().optional(),
  }).catchall(z.any()).nullable().optional(),

  is_active: z.boolean().optional(),
  is_test_mode: z.boolean().optional(),
  icon_name: z.string().nullable().optional(),
  extra_fees: z.number().min(0, "الرسوم الإضافية لا يمكن أن تكون سالبة").optional(),
  logo: z.any().nullable().optional(),

  supported_currencies: z.array(z.string().min(1))
  .optional()
  .default([]),

  min_amount: z.number()
    .min(0, "الحد الأدنى لا يمكن أن يكون سالبًا")
    .nullable()
    .optional(),

  max_amount: z.number()
    .min(0, "الحد الأقصى لا يمكن أن يكون سالبًا")
    .nullable()
    .optional(),

  allows_digital: z.boolean().optional(),
  allows_physical: z.boolean().optional(),

  country_ids: z.array(z.number().int().positive())
    .optional()
    .default([]),
}).superRefine((data, ctx) => {
    const credentials = data.credentials;

    if (data.slug === "vodafone_cash") {
      if (!credentials?.wallet_number?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["credentials", "wallet_number"],
          message: "رقم محفظة فودافون كاش مطلوب",
        });
      }
    }

    if (data.slug === "instapay") {
      if (!credentials?.ipa?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["credentials", "ipa"],
          message: "عنوان InstaPay مطلوب",
        });
      }
    }
  });;

export type PaymentGatewayFormData = z.infer<typeof paymentGatewaySchema>;
export type PaymentGatewayFormInput = z.input<typeof paymentGatewaySchema>;