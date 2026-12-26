// src/features/product/dashboard/hooks/useProductsPage.ts
import { useState, useCallback } from "react";
import { confirm } from "@/shared/components/confirmModal/confirm";
import { useProductStore } from "../../model/store/useProductStore";
import type { InitialProductData } from "../../model/types/productForm.types";
import productServices from "../../api/product.service";
import type { Product, ProductFilters } from "../../model/types/product.types";
import type { TranslatedText } from "@/shared/types/types";
import { useProductSnapshots } from "../../dashboard/hook/useProductSnapshots";

export function useProductsPage() {
    const [showTrashed, setShowTrashed] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<InitialProductData | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const {
        pagination,
        fetch,
        fetchTrashed,
        items,
        trashedItems,
        delete: deleteProduct,
        restore,
        forceDelete,
        toggleStatus,
    } = useProductStore();

    const {
        publishSnapshot,
        report,
        isSubmitting,
        error,
    } = useProductSnapshots();

    const isLoading = useProductStore(
        (state) => state.isFetching
    );


    const activeCount = items.filter(p => p.status === 'active').length;

    const handleFilterServer = useCallback(
        (filters?: ProductFilters) => {
            if (showTrashed) {
                return fetchTrashed(filters);
            }

            return fetch(filters);
        },
        [showTrashed, fetch, fetchTrashed]
    );

    const handleEdit = async (product: Product<TranslatedText>) => {
        try {

            const response = await productServices.getById(product.id);

            if (response.status !== "success" || !response.data?.product) {
                throw new Error("Failed to load product details");
            }

            setSelectedProduct(response.data.product);
            setIsModalOpen(true);

        } catch (error) {
            console.error("Failed to load product details:", error);
        } 
    };

    const handleDelete = async (id: number | string) => {
        const result = await confirm({
            title: "Delete Product",
            description: "Are you sure you want to delete this product?",
            confirmText: "Confirm",
            cancelText: "Cancel",
        });

        if (!result) return;
        await deleteProduct(id);
    };

    const handleForceDelete = async (id: number | string) => {
        const result = await confirm({
            title: "Force Delete Product",
            description: "Are you sure you want to delete this product?",
            confirmText: "Confirm",
            cancelText: "Cancel",
        });

        if (!result) return;
        await forceDelete(id);
    };

    const handleRestore = async (id: number | string) => {
        await restore(id);
    };

    const handleStatusChange = (id: number | string) => {
        if (showTrashed) return;
        toggleStatus(id);
    };

    const openCreateModal = () => {
        setSelectedProduct(null);
        setIsModalOpen(true);
    };

    return {
        showTrashed,
        isLoading,
        setShowTrashed,
        selectedProduct,
        isModalOpen,
        setIsModalOpen,
        products: items,
        trashedProducts: trashedItems,
        pagination,
        activeCount,
        handleFilterServer,
        handleEdit,
        handleForceDelete,
        handleDelete,
        handleRestore,
        handleStatusChange,
        openCreateModal,

        // Product Snapshot
        publishSnapshot,
        snapshotReport: report,
        isSnapshotPublishing: isSubmitting,
        snapshotError: error,
    };
}