import type { z } from "zod";
import { shippingRateSchema } from "../schema/shippingRateSchema";

type ShippingRateBaseDto = Omit<
  z.infer<typeof shippingRateSchema>,
  "city_id" | "city_ids" | "country_id"
>;

export type CreateShippingRateDto = ShippingRateBaseDto & {
  city_id: number;
};

export type BulkCreateShippingRateDto = ShippingRateBaseDto & {
  country_id: number;
  city_ids: number[];
};

export type UpdateShippingRateDto = Partial<ShippingRateBaseDto> & {
  city_id: number;
};