import { useState } from "react";
import productService from "../../api/product.service";
import type { InitialProductData } from "../../model/types/productForm.types";
import type { Product } from "../../model/types/product.types";

export function useProductModal() {
    const [selectedProduct, setSelectedProduct] =
        useState<InitialProductData | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoadingProduct, setIsLoadingProduct] = useState(false);

    const openCreateModal = () => {
        setSelectedProduct(null);
        setIsModalOpen(true);
    };

    const handleEdit = async (product: Product) => {
        setIsModalOpen(false);
        setSelectedProduct(null);
        setIsLoadingProduct(true);

        try {
            const response = await productService.getById(product.id);

            setSelectedProduct(response.data.product);
            setIsModalOpen(true);
        } catch (error) {
            console.error("Failed to fetch product details:", error);
        } finally {
            setIsLoadingProduct(false);
        }
    };

    return {
        selectedProduct,
        isModalOpen,
        setIsModalOpen,
        openCreateModal,
        handleEdit,
        isLoadingProduct,
    };
}