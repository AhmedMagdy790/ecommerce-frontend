
import { storeApi } from "@/api/client";
import { readFromSource } from "@/api/r2-source";
import type { ProductListResponse } from "@/features/product/model/types/product.api";
import type { ProductFilters } from "@/features/product/model/types/product.types";


type ProductListData = ProductListResponse<string>["data"];

export const productPublicService = {
    getProducts(
        params?: ProductFilters,
        lang: string = "ar"
    ): Promise<ProductListResponse<string>> {
        const isDefaultFirstPage =
            !params?.search &&
            !params?.category_id &&
            !params?.brand_id &&
            !params?.brand &&
            !params?.min_price &&
            !params?.max_price &&
            (!params?.page || params.page === 1);

        if (!isDefaultFirstPage) {
            return storeApi.getProducts<ProductListResponse<string>>(params);
        }

        return readFromSource<ProductListData>({
            r2Path: `v1/shop/products/products-${lang}.json`,
            apiCall: () =>
                storeApi.getProducts<ProductListResponse<string>>(params),
        });
    },
};