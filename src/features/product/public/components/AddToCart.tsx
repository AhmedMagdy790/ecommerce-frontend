import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ShoppingBag, Check, LoaderCircle, PackageX } from "lucide-react";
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
  const { isRTL } = useLang();

  const safeMaxStock = Math.max(0, maxStock);
  const isAvailable = Boolean(stock) && safeMaxStock > 0;

  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const timeoutRef = useRef<number | null>(null);
  const selectionKey = `${productId}:${variants?.size ?? ""}:${variants?.color ?? ""}`;
  const [prevSelectionKey, setPrevSelectionKey] = useState(selectionKey);

  if (selectionKey !== prevSelectionKey) {
    setPrevSelectionKey(selectionKey);
    setQuantity(1);
    setIsAdded(false);
    setHasError(false);
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const isPending = isAdding || isSubmitting;
  const boundedQuantity = isAvailable
    ? Math.max(1, Math.min(quantity, safeMaxStock))
    : 0;
  const canIncrease = isAvailable && boundedQuantity < safeMaxStock;
  const canDecrease = isAvailable && boundedQuantity > 1;

  const fontFamilyStyle = {
    fontFamily: isRTL ? "var(--font-arabic)" : "var(--font-sans)",
  };

  async function handleAddToCart() {
    if (isPending || isAdded || !isAvailable || boundedQuantity < 1) {
      return;
    }

    setHasError(false);
    setIsSubmitting(true);

    try {
      const added = await onAddToCart({
        productId,
        quantity: boundedQuantity,
        variants,
      });

      if (!added) {
        setHasError(true);
        return;
      }

      setIsAdded(true);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        setIsAdded(false);
      }, 2000);
    } catch {
      setHasError(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="mt-8 flex w-full flex-col gap-6"
    >
      {/* Stock Status */}
      <div className="flex items-center gap-2">
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            isAvailable ? "bg-emerald-500 animate-pulse" : "bg-red-500"
          }`}
        />

        <span
          className={`text-xs font-semibold ${
            isAvailable
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400"
          }`}
          style={fontFamilyStyle}
        >
          {isAvailable
            ? t("stock.inStock", { defaultValue: "In Stock" })
            : t("stock.outOfStock", { defaultValue: "Out of Stock" })}
        </span>
      </div>

      {!isAvailable ? (
        /* Unavailable Product */
        <div
          role="status"
          className="flex flex-col items-center gap-3 rounded-panel border border-border bg-surface-secondary p-6 text-center"
        >
          <PackageX className="h-9 w-9 text-text-muted" />

          <p
            className="font-semibold text-text-primary"
            style={fontFamilyStyle}
          >
            {t("stock.unavailableMessage", {
              defaultValue: "Sorry, this product is currently unavailable.",
            })}
          </p>
        </div>
      ) : (
        <>
          {/* Quantity Selector */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="text-xs font-semibold uppercase tracking-wider text-text-secondary"
                style={fontFamilyStyle}
              >
                {t("quantity.label", { defaultValue: "Quantity:" })}
              </span>

              <div className="inline-flex items-center rounded-panel border border-border bg-surface-secondary p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) => Math.max(1, Math.min(prev, safeMaxStock) - 1))
                  }
                  disabled={!canDecrease || isPending}
                  aria-label="Decrease quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-card border border-border bg-surface text-text-primary transition-all hover:bg-surface-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                >
                  -
                </button>

                <span className="min-w-10 text-center text-sm font-bold text-text-primary">
                  {boundedQuantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      Math.min(safeMaxStock, Math.min(prev, safeMaxStock) + 1)
                    )
                  }
                  disabled={!canIncrease || isPending}
                  aria-label="Increase quantity"
                  className="flex h-9 w-9 items-center justify-center rounded-card border border-border bg-surface text-text-primary transition-all hover:bg-surface-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {hasError && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {t("errors.addToCart", {
                defaultValue:
                  "Could not add this product to your cart. Please try again.",
              })}
            </p>
          )}

          {/* Add to Cart Button */}
          <button
            type="button"
            disabled={isPending || isAdded || !isAvailable}
            onClick={() => void handleAddToCart()}
            className={`inline-flex w-full items-center justify-center gap-3 rounded-card px-8 py-4 text-base font-semibold shadow-xl transition-all duration-[var(--duration-normal)] ease-[var(--ease-default)] ${
              isAdded
                ? "scale-[1.02] bg-emerald-600 text-white"
                : "bg-primary text-text-inverse hover:scale-[1.01] hover:opacity-90 active:scale-95"
            } disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
            style={fontFamilyStyle}
          >
            {isPending ? (
              <>
                <LoaderCircle size={20} className="animate-spin" />
                <span>
                  {t("cart.adding", { defaultValue: "Adding..." })}
                </span>
              </>
            ) : isAdded ? (
              <>
                <Check size={20} className="animate-bounce" />
                <span>
                  {t("cart.addedSuccess", { defaultValue: "Added to Cart!" })}
                </span>
              </>
            ) : (
              <>
                <ShoppingBag size={20} />
                <span>
                  {t("actions.addToCart", { defaultValue: "Add to Cart" })}
                </span>
              </>
            )}
          </button>
        </>
      )}
    </div>
  );
}