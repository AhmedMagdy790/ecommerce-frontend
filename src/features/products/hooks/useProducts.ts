import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useLang } from "@/shared/context/LanguageContext";

import type {
    Product,
    ProductFilters,
} from "@/features/product/model/types/product.types";



import type { PaginationMeta } from "@/shared/types/api.types";

import {
    mapProductDetails,
    type ProductDetails,
} from "@/features/product/adapters/productDetailsAdapter";

import { storeApi } from "@/api/client";
import { productPublicService } from "../api/productPublicService";
import type { ProductListResponse } from "@/features/product/model/types/product.api";

export interface SingleProductApiResponse {
    status: string;
    message: string;
    data: Product<string>;
}

export interface ProductsQueryResult {
    items: Product<string>[];
    pagination: PaginationMeta;
}

export const useProducts = (params?: ProductFilters) => {
    const { lang } = useLang();

    return useQuery<
        ProductListResponse<string>,
        Error,
        ProductsQueryResult
    >({
        queryKey: [
            "products",
            params?.category_id,
            params?.brand_id,
            params?.brand,
            params?.min_price,
            params?.max_price,
            params?.search,
            params?.sort,
            params?.order,
            params?.page,
            params?.limit,
            lang,
        ],

        queryFn: () => productPublicService.getProducts(params, lang),

        select: (response): ProductsQueryResult => {
            const payload = response?.data;

            return {
                items: payload?.items ?? [],
                pagination: payload?.pagination ?? {
                    current_page: 1,
                    last_page: 1,
                    per_page: 12,
                    total: 0,
                    type: "server",
                },
            };
        },

        placeholderData: keepPreviousData,
        staleTime: 1000 * 60 * 5,
    });
};

export const useProductBySlug = (slug: string, enabled = true) => {
    const { lang } = useLang();

    return useQuery<SingleProductApiResponse, Error, ProductDetails>({
        queryKey: ["product", slug, lang],

        queryFn: () =>
            storeApi.getProductById<SingleProductApiResponse>(slug),

        select: (response) => mapProductDetails(response.data),

        enabled: Boolean(slug) && enabled,
        staleTime: 1000 * 60 * 5,
    });
};