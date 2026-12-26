// src/features/product/types/product.api.ts

import type { PaginationMeta, SuccessApiResponse } from "@/shared/types/api.types";
import type { ProductFormData } from "../schema/productSchema";
import type { Product, ProductStats } from "./product.types";
import type { TranslatedText } from "@/shared/types/types";
import type { InitialProductData } from "./productForm.types";

export interface ProductSnapshotReport {
  uploaded: string[];

  skipped: {
    path: string;
    reason: string;
  }[];

  failed: {
    path: string;
    reason: string;
  }[];
}

export type ProductSnapshotResponse =
  SuccessApiResponse<ProductSnapshotReport>;

export type ProductListResponse<
  TName = TranslatedText
> = SuccessApiResponse<{
    items: Product<TName>[];
    pagination: PaginationMeta;
    stats: ProductStats;
}>;

export type ProductSingleResponse = SuccessApiResponse<{ product: Product<TranslatedText> }>;
export type ProductUpdateDto = Partial<ProductFormData>;
export type ProductDeleteResponse = SuccessApiResponse<null>;

export type ProductRestoreResponse = SuccessApiResponse<Product<TranslatedText>>;

export type ProductDetailsResponse = SuccessApiResponse<{
  product: InitialProductData;
}>;