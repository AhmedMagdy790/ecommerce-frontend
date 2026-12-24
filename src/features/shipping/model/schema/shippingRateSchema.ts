import { z } from "zod";

const optionalNonNegativeNumber = z.preprocess((value) => {
  if (value === "" || value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === "number" && Number.isNaN(value)) return undefined;
  return value;
}, z.number().min(0, "validation.min_zero").nullable().optional());

export const shippingRateSchema = z
  .object({
    city_id: z.preprocess(
      (value) => value === 0 || value === "" ? undefined : value,
      z.number().int().positive().optional(),
    ),
    city_ids: z.array(z.number().int().positive()).optional(),

    country_id: z.number().int().positive().optional(),
    shipping_courier_id: z
      .number({ error: "validation.required" })
      .min(1, "validation.required"),

    shipping_fee: z
      .number({
        error: (issue) =>
          issue.input === undefined ? "validation.required" : "validation.number",
      })
      .min(0, "validation.min_zero"),

    estimated_delivery_from: z
      .number()
      .int()
      .min(1, "validation.min_one")
      .max(30, "validation.max_thirty"),

    estimated_delivery_to: z
      .number()
      .int()
      .min(1, "validation.min_one")
      .max(30, "validation.max_thirty"),

    cod_fee: z
      .number({
        error: (issue) =>
          issue.input === undefined ? "validation.required" : "validation.number",
      })
      .min(0, "validation.min_zero"),

    base_cost: z
      .number({
        error: (issue) =>
          issue.input === undefined ? "validation.required" : "validation.number",
      })
      .min(0, "validation.min_zero"),

    base_weight: z
      .number({
        error: (issue) =>
          issue.input === undefined ? "validation.required" : "validation.number",
      })
      .min(0, "validation.min_zero"),

    extra_per_kg: z
      .number({
        error: (issue) =>
          issue.input === undefined ? "validation.required" : "validation.number",
      })
      .min(0, "validation.min_zero"),

    max_weight: optionalNonNegativeNumber,
    free_shipping_threshold: optionalNonNegativeNumber,

    is_active: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.estimated_delivery_to < data.estimated_delivery_from) {
      ctx.addIssue({
        code: "custom",
        path: ["estimated_delivery_to"],
        message: "validation.invalid_delivery_range",
      });
    }

    const hasCity = Boolean(data.city_id && data.city_id > 0);
    const hasBulkCities = Boolean(data.city_ids?.length);
    const hasCountry = Boolean(data.country_id && data.country_id > 0);

    // لازم نختار إما مدينة واحدة أو عدة مدن، وليس الاثنين.
    if (hasCity === hasBulkCities) {
      ctx.addIssue({
        code: "custom",
        path: ["city_id"],
        message: "validation.required",
      });
    }

    // Bulk يحتاج country_id.
    if (hasBulkCities && !hasCountry) {
      ctx.addIssue({
        code: "custom",
        path: ["country_id"],
        message: "validation.required",
      });
    }
  });

export type ShippingRateFormData = z.infer<typeof shippingRateSchema>;
export type ShippingRateFormInput = z.input<typeof shippingRateSchema>;