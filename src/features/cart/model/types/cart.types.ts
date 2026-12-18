import type { Product } from "@/features/product/model/types/product.types";

export interface CartMergePayload {
  merge_id: string;
}

export type CartProduct = Pick<
  Product<string>,
  "id" | "name" | "slug" | "thumbnail"
>;

export interface CartVariantData {
  id?: number;
  sku?: string | null;
  price: number;
  color?: string | null;
  size?: string | null;
}

export interface ICartItem {
  id: number;
  product_variant_id: number;
  quantity: number;
  item_total: number;
  product: CartProduct;
  variant: CartVariantData;
}

export interface CheckoutSelectionItem {
  product_variant_id: number;
  quantity: number;

  // بيانات عرض فقط
  product: {
    name: string;
    thumbnail: string | null;
  };

  variant: {
    sku?: string | null;
    price: number;
    color?: string | null;
    size?: string | null;
  };
}

export interface ILocalCartItem {
  product_variant_id: number | string;
  quantity: number;
  product: Pick<CartProduct, "name" | "thumbnail">;
  variant: CartVariantData;
}

export type CartItemData = ICartItem | ILocalCartItem;

export const isServerCartItem = (
  item: CartItemData
): item is ICartItem => "id" in item;

export type AddToCartInput = ILocalCartItem;

export type CartItem = ICartItem;