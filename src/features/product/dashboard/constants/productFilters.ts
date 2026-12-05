import { type TFunction } from "i18next";
import { type FilterField } from "@/shared/components/DataTable/FiltterDataTable";
import type { ProductFilters } from "../../model/types/product.types";

export const getProductFilters = (
    t: TFunction,
    categoryOptions: { label: string; value: number }[]
): FilterField<ProductFilters>[] => [
    {
        key: "name",
        label: t("filters.name"),
        type: "text",
        placeholder: t("filters.search_placeholder"),
    },
    {
        key: "category_id",
        label: t("filters.category"),
        type: "select",
        options: [
            { label: t("filters.all_categories"), value: null },
            ...categoryOptions,
        ],
    },
    {
        key: "min_price",
        label: t("filters.min_price"),
        type: "text",
        placeholder: "10",
    },
    {
        key: "max_price",
        label: t("filters.max_price"),
        type: "text",
        placeholder: "1000",
    },
    {
        key: "status",
        label: t("filters.status"),
        type: "select",
        options: [
            { label: t("status.all"), value: "" },
            { label: t("status.active"), value: "active" },
            { label: t("status.archived"), value: "archived" },
            { label: t("status.draft"), value: "draft" },
        ],
    },
];