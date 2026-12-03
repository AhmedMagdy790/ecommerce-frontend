// src/features/product/constants/product.constants.ts

import type { ProductFilters } from "../types/product.types";

export const DEFAULT_PRODUCT_FILTERS: ProductFilters = {
  search: "",
  page: 1,
  per_page: 5,
  limit: 5
};