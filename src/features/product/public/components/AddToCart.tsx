// src/pages/ProductDetails/components/AddToCart.tsx

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ShoppingBag, Check, LoaderCircle } from "lucide-react";
import { useLang } from "@/shared/context/LanguageContext";

interface AddToCartProps {
  productId: string;
  stock?: boolean;
  maxStock?: number;
  isAdding?: boolean;

  variants?: {
    size?: string;
    color?: string;
  };

  onAddToCart: (payload: {
    productId: string;
    quantity: number;
    variants?: {
      size?: string;
      color?: string;
    };
  }) => Promise<boolean>;
}

export default function AddToCart({
  productId,
  stock = true,
  maxStock = 0,
  isAdding = false,
  variants,
  onAddToCart,
}: AddToCartProps) {
  const { t } = useTranslation("product");
  const { lang, isRTL } = useLang();

  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const isPending = isAdding || isSubmitting;
  const isMaxStock = quantity < maxStock;

  async function handleAddToCart() {
    if (isPending || isAdded) return;

    setHasError(false);
    setIsSubmitting(true);

    try {
      const added = await onAddToCart({
        productId,
        quantity,
        variants,
      });
      if (!added) return;

      setIsAdded(true);
      window.setTimeout(() => setIsAdded(false), 2000);
    } catch {
      setHasError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div 
      dir={isRTL ? "rtl" : "ltr"}
      className="mt-8 flex flex-col gap-6 w-full"
    >
      {/* Quantity Selector and Stock Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Counter Widget */}
        <div className="flex items-center gap-3">
          <span 
            className="text-xs font-semibold text-text-secondary uppercase tracking-wider"
            style={{ fontFamily: lang === "ar" ? "var(--font-arabic)" : "var(--font-sans)" }}
          >
            {t("quantity.label", { defaultValue: lang === "ar" ? "الكمية:" : "Quantity:" })}
          </span>

          <div className="inline-flex items-center rounded-panel border border-border bg-surface-secondary p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={!stock || quantity <= 1}
              aria-label="Decrease quantity"
              className="h-9 w-9 flex items-center justify-center rounded-card bg-surface border border-border text-text-primary transition-all hover:bg-surface-secondary active:scale-95 disabled:opacity-40 disabled:pointer-events-none"
            >
              -
            </button>

            <span className="min-w-10 text-center text-sm font-bold text-text-primary">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              disabled={!stock || !isMaxStock}
              aria-label="Increase quantity"
              className="h-9 w-9 flex items-center justify-center rounded-card bg-surface border border-border text-text-primary transition-all hover:bg-surface-secondary active:scale-95 disabled:opacity-40 disabled:pointer-events-none"
            >
              +
            </button>
          </div>
        </div>

        {/* Live Stock Indicator Badge */}
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${stock ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
          <span 
            className={`text-xs font-semibold ${stock ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
            style={{ fontFamily: lang === "ar" ? "var(--font-arabic)" : "var(--font-sans)" }}
          >
            {stock 
              ? t("stock.inStock", { defaultValue: lang === "ar" ? "متوفر في المخزون" : "In Stock" })
              : t("stock.outOfStock", { defaultValue: lang === "ar" ? "نفد من المخزون" : "Out of Stock" })}
          </span>
        </div>

      </div>

      {hasError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {t("errors.addToCart", {
            defaultValue: lang === "ar"
              ? "تعذر إضافة المنتج للسلة. حاول مرة أخرى."
              : "Could not add this product to your cart. Please try again.",
          })}
        </p>
      )}

      {/* Main Add to Cart Action Button */}
      <button
        type="button"
        disabled={!stock || isPending || isAdded}
        onClick={() => void handleAddToCart()}
        className={`w-full inline-flex items-center justify-center gap-3 rounded-card py-4 px-8 text-base font-semibold shadow-xl transition-all duration-[var(--duration-normal)] ease-[var(--ease-default)] ${
          isAdded 
            ? "bg-emerald-600 text-white scale-[1.02]" 
            : "bg-primary text-text-inverse hover:opacity-90 hover:scale-[1.01] active:scale-95"
        } disabled:cursor-not-allowed disabled:opacity-50 disabled:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
        style={{ fontFamily: lang === "ar" ? "var(--font-arabic)" : "var(--font-sans)" }}
      >
        {isPending ? (
          <>
            <LoaderCircle size={20} className="animate-spin" />
            <span>
              {t("cart.adding", {
                defaultValue: lang === "ar" ? "جاري الإضافة..." : "Adding...",
              })}
            </span>
          </>
        ) : isAdded ? (
          <>
            <Check size={20} strokeWidth={2.5} className="animate-bounce" />
            <span>{t("cart.addedSuccess", { defaultValue: lang === "ar" ? "تمت الإضافة بنجاح!" : "Added to Cart!" })}</span>
          </>
        ) : (
          <>
            <ShoppingBag size={20} strokeWidth={2.2} />
            <span>
              {stock
                ? t("actions.addToCart", { defaultValue: lang === "ar" ? "أضف إلى السلة" : "Add to Cart" })
                : t("actions.unavailable", { defaultValue: lang === "ar" ? "غير متوفر حالياً" : "Out of Stock" })}
            </span>
          </>
        )}
      </button>

    </div>
  );
}