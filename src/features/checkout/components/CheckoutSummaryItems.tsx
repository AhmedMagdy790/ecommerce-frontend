import { useTranslation } from "react-i18next";

import { formatCurrency } from "@/shared/utils/currency";
import { useLang } from "@/shared/context/LanguageContext";
import CheckoutSummarySkeleton from "./CheckoutSummarySkeleton";
import type { CartItemData } from "@/features/cart/model/types/cart.types";


interface CheckoutSummaryItemsProps {
  items: CartItemData[];
  isLoading: boolean;
  currency: string;
}

function amount(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function CheckoutSummaryItems({
  items,
  isLoading,
  currency,
}: CheckoutSummaryItemsProps) {
  const { t } = useTranslation("checkout");
  const { lang } = useLang();

  if (isLoading) {
    return <CheckoutSummarySkeleton />;
  }

  if (!items.length) {
    return (
      <p className="text-sm text-text-secondary text-center py-4">
        {t("summary.emptyCart", {
          defaultValue:
            lang === "ar" ? "سلة التسوق فارغة" : "Your cart is empty",
        })}
      </p>
    );
  }

  return (
    <div className="space-y-3 max-h-60 overflow-y-auto pe-1">
      {items.map((item) => {
        const name = item.product?.name ?? "Product Item";
        const quantity = item.quantity ?? 1;

        const unitPrice = amount(item.variant?.price);

        const itemTotal =
          "item_total" in item
            ? amount(item.item_total)
            : unitPrice * quantity;

        const imageUrl =
          item.product?.thumbnail ?? null;

        return (
          <div
            key={item.product_variant_id}
            className="flex items-center justify-between text-sm gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name}
                  loading="lazy"
                  className="h-12 w-12 rounded-card object-cover border border-border shrink-0 bg-surface-secondary"
                />
              ) : (
                <div className="h-12 w-12 rounded-card bg-surface-secondary border border-border flex items-center justify-center text-xs text-text-muted shrink-0 font-medium">
                  IMG
                </div>
              )}

              <div className="min-w-0">
                <p
                  className="font-semibold text-text-primary truncate"
                  style={{
                    fontFamily:
                      lang === "ar"
                        ? "var(--font-arabic)"
                        : "var(--font-sans)",
                  }}
                >
                  {name}
                </p>

                <p className="text-xs text-text-secondary">
                  {t("summary.quantity", {
                    count: quantity,
                    defaultValue:
                      lang === "ar"
                        ? `الكمية: ${quantity}`
                        : `Qty: ${quantity}`,
                  })}
                </p>
              </div>
            </div>

            <span className="font-bold text-sm text-text-primary shrink-0">
              {formatCurrency(itemTotal, currency)}
            </span>
          </div>
        );
      })}
    </div>
  );
}