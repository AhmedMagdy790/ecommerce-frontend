// src/features/product/dashboard/pages/ProductPage.tsx
import { useTranslation } from "react-i18next";
import { useMemo } from "react";
import { CloudUpload } from "lucide-react";

import DataTable from "@/shared/components/DataTable/DataTable";
import BaseModalProduct from "../components/modal/BaseModalProduct";
import { useProductsPage } from "@/features/product/shared/hooks/useProductsPage";
import { getProductColumns } from "../constants/ProductColumns";
import { getProductFilters } from "../constants/productFilters";
import type { Product } from "../../model/types/product.types";
import type { TranslatedText } from "@/shared/types/types";
import { getLocalizedName } from "@/shared/utils/localizeName";
import { useLang } from "@/shared/context/LanguageContext";
import { HeaderDashboard } from "@/shared/components/HeaderDashboard";
import ProductStatusCards from "../components/ProductStatusCards";
import { useCategoryOptions } from "@/features/category/dashboard/hook/useCategoryOptions";

export default function ProductPage() {
    const { t } = useTranslation("product");
    const { lang } = useLang();
    const { categoryOptions } = useCategoryOptions();

    const {
        showTrashed,
        setShowTrashed,
        selectedProduct,
        isModalOpen,
        setIsModalOpen,
        products,
        trashedProducts,
        pagination,
        handleFilterServer,
        handleEdit,
        handleDelete,
        handleRestore,
        handleStatusChange,
        openCreateModal,
        isLoading,
        publishSnapshot,
        snapshotReport,
        isSnapshotPublishing,
        snapshotError,
    } = useProductsPage();

    const productFilters = useMemo(
        () => getProductFilters(t, categoryOptions),
        [t, categoryOptions]
    );

    const columns = useMemo(
        () =>
            getProductColumns({
                t,
                lang,
                showTrashed,
                onStatusChange: handleStatusChange,
            }),
        [t, lang, showTrashed, handleStatusChange]
    );

    console.log("snapshotReport", snapshotReport)

    return (
        <div className="p-6 lg:p-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <HeaderDashboard
                    t={t}
                    showTrashed={showTrashed}
                    onToggleTrashed={() => setShowTrashed(!showTrashed)}
                    openCreateModal={openCreateModal}
                />

                <button
                    type="button"
                    disabled={isSnapshotPublishing || showTrashed}
                    onClick={() => publishSnapshot(false)}
                    className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <CloudUpload size={18} />
                    {isSnapshotPublishing
                        ? t("snapshot.publishing")
                        : t("snapshot.publish")}
                </button>
            </div>

            {snapshotError && (
                <div className="rounded-lg border border-red-300 p-3 text-sm text-red-600">
                    {snapshotError.message}
                </div>
            )}

            {snapshotReport && (
                <div className="rounded-lg border border-[var(--color-border)] p-4 space-y-2">
                    <h3 className="font-semibold">{t("snapshot.result")}</h3>

                    <p>{t("snapshot.uploaded")}: {snapshotReport.uploaded.length}</p>
                    <p>{t("snapshot.skipped")}: {snapshotReport.skipped.length}</p>
                    <p>{t("snapshot.failed")}: {snapshotReport.failed.length}</p>
                </div>
            )}

            <ProductStatusCards />

            <DataTable<Product<TranslatedText>>
                data={showTrashed ? trashedProducts : products}
                showTrashed={showTrashed}
                meta={pagination}
                loading={isLoading ?? false}
                paginationMode={pagination.type}
                filterSideServer={handleFilterServer}
                columns={columns}
                pageSize={5}
                filterFields={productFilters}
                onDelete={(item) => handleDelete(item.id)}
                onEdit={(item) => handleEdit(item)}
                onRestore={(item) => handleRestore(item.id)}
                renderMobileCard={(item) => {
                    const name = getLocalizedName(item.name, lang);
                    const brand = getLocalizedName(item?.brand?.name ?? "", lang) || "";

                    return (
                        <div>
                            <p className="font-bold text-[var(--color-text-primary)]">
                                {name}
                            </p>
                            <p className="text-sm text-[var(--color-text-secondary)]">
                                {brand}
                            </p>
                        </div>
                    );
                }}
            />

            <BaseModalProduct
                isOpen={isModalOpen}
                closeModal={() => setIsModalOpen(false)}
                product={selectedProduct}
            />
        </div>
    );
}