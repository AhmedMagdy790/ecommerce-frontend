// src/features/product/types/product.dto.ts

import type { z } from "zod";
import type { productSchema } from "../schema/productSchema";


type ProductSchemaData = z.infer<typeof productSchema>;

export type CreateProductDto = Omit<
  ProductSchemaData,
  "featured_image_url" | "remove_featured_image"
> & {
  featured_image_url?: string;
  remove_featured_image?: boolean;
};

export type UpdateProductDto = Partial<CreateProductDto>
