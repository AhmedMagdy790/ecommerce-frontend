import { useLang } from "@/shared/context/LanguageContext";
import { formatCurrency } from "@/shared/utils/currency";
import { Trash2, Plus, Minus, ImageOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { CartItemData } from "@/features/cart/model/types/cart.types";

interface CartItemProps {
  item: CartItemData;
  isSelected: boolean;
  onToggleSelection: (id: number | string) => void;
  onIncrease?: (id: number | string) => void;
  onDecrease?: (id: number | string) => void;
  onRemove?: (id: number | string) => void;
}

export default function CartItem({
  item,
  isSelected,
  onToggleSelection,
  onIncrease,
  onDecrease,
  onRemove,
}: CartItemProps) {
  const { isRTL, lang } = useLang();
  const { t } = useTranslation("cart");

  if (!item) return null;

  const variantId = item.product_variant_id;
  const unitPrice = Number(item.variant?.price ?? 0);

  const itemTotal =
    "item_total" in item && item.item_total != null
      ? Number(item.item_total)
      : unitPrice * item.quantity;

  const productImage = item.product?.thumbnail;
  const productName = item.product?.name ?? "";

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 rounded-panel bg-surface border border-border shadow-xs gap-4 transition-all hover:border-border-hover"
    >
      <div className="flex items-center gap-4 min-w-0 flex-1">

        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelection(variantId)}
          aria-label={isRTL ? "اختيار المنتج للشراء" : "Select item for checkout"}
          className="size-4 shrink-0 accent-primary cursor-pointer"
        />

        <div className="w-20 h-20 shrink-0 rounded-card overflow-hidden bg-surface-secondary border border-border">
          {productImage ? (
            <img
              src={productImage}
              alt={productName}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-muted">
              <ImageOff size={24} />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 min-w-0">
          <h3
            className="text-base font-bold text-text-primary"
            style={{
              fontFamily: isRTL
                ? "var(--font-arabic)"
                : "var(--font-sans)",
            }}
          >
            {productName}
          </h3>

          <div className="flex flex-wrap items-center gap-3 text-xs text-text-secondary">
            {item.variant?.sku && (
              <span>
                {t("sku", {
                  defaultValue: lang === "ar" ? "رمز المنتج:" : "SKU:",
                })}{" "}
                <strong className="text-text-primary">
                  {item.variant.sku}
                </strong>
              </span>
            )}

            {item.variant?.color && (
              <span>
                {t("color", {
                  defaultValue: lang === "ar" ? "اللون:" : "Color:",
                })}{" "}
                <strong className="text-text-primary">
                  {item.variant.color}
                </strong>
              </span>
            )}

            {item.variant?.size && (
              <span>
                {t("size", {
                  defaultValue: lang === "ar" ? "المقاس:" : "Size:",
                })}{" "}
                <strong className="text-text-primary">
                  {item.variant?.size}
                </strong>
              </span>
            )}
          </div>

          <div className="text-sm font-semibold text-primary mt-1">
            {formatCurrency(unitPrice)}
            <span className="text-xs text-text-muted mx-1.5 font-normal">
              ({isRTL ? "للقطعة" : "each"})
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between w-full sm:w-auto gap-6">
        <div className="flex items-center border border-border rounded-card bg-surface-secondary overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => onDecrease?.(variantId)}
            disabled={item.quantity <= 1}
            className="p-2 hover:bg-surface transition-colors text-text-primary disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Decrease quantity"
          >
            <Minus size={14} />
          </button>

          <span className="px-4 text-sm font-semibold text-text-primary min-w-8 text-center">
            {item.quantity}
          </span>

          <button
            type="button"
            onClick={() => onIncrease?.(variantId)}
            className="p-2 hover:bg-surface transition-colors text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="text-end min-w-[80px]">
          <span className="text-base font-bold text-text-primary">
            {formatCurrency(itemTotal)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onRemove?.(variantId)}
          className="p-2 rounded-card text-red-500 hover:bg-red-500/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          aria-label="Remove item"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}