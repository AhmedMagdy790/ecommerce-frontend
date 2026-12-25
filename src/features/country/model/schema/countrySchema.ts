import { createTranslatedSchema } from "@/shared/utils/schemas";
import { z } from "zod";

export const countrySchema = z.object({
  name: createTranslatedSchema(),
  code: z
    .string()
    .trim()
    .min(2, "رمز الدولة يجب أن يكون حرفين على الأقل")
    .max(3, "رمز الدولة لا يمكن أن يتجاوز 3 أحرف"),
  currency: z
    .string()
    .trim()
    .length(3, "رمز العملة يجب أن يكون 3 أحرف (مثل USD, EGP)"),
  phone_code: z.string().trim().min(1, "مفتاح الهاتف مطلوب"),
  is_active: z.boolean().default(true),
});

export const bulkCountryStatusSchema = z.object({
  ids: z.array(z.union([z.number().int().positive(), z.string().min(1)])).min(1),
  is_active: z.boolean(),
});

export type CountryFormData = z.infer<typeof countrySchema>;
export type CountryFormInput = z.input<typeof countrySchema>;
export type BulkCountryStatusInput = z.infer<typeof bulkCountryStatusSchema>;