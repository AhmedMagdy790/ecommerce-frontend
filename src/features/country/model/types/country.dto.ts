import type { z } from "zod";
import {
  countrySchema,
  type BulkCountryStatusInput,
} from "../schema/countrySchema";

export type CreateCountryDto = z.infer<typeof countrySchema>;

export type UpdateCountryDto = Partial<CreateCountryDto>;

export type BulkUpdateCountryStatusDto = BulkCountryStatusInput;