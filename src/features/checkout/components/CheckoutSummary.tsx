import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  ShoppingBag,
  Tag,
  Truck,
  Receipt,
  Loader2,
} from "lucide-react";

import { useCart } from "@/features/cart/hooks/useCart";
import { formatCurrency, roundCurrency } from "@/shared/utils/currency";
import { useLang } from "@/shared/context/LanguageContext";
import { useRegion } from "@/shared/context/RegionContext";
import { useShippingCalculation } from "../context/ShippingCalculationContext";
import CheckoutSummaryItems from "./CheckoutSummaryItems";
import { useCheckoutSelection } from "../hooks/useCheckoutSelection";

interface CheckoutSummaryProps {
  loading?: boolean;
}

export default function CheckoutSummary({
  loading = false,
}: CheckoutSummaryProps) {
  const { t } = useTranslation("checkout");
  const { isRTL, lang } = useLang();
  const { control } = useFormContext();

  const { isCalculating } = useShippingCalculation();
  const { currency: regionCurrency } = useRegion();
  const { cartItems, isLoading: isCartLoading } = useCart();
  const { selectedItems } = useCheckoutSelection();

  const [
    shippingCost,
    tax,
    discount,
    formCurrency,
    paymentFee,
    codFee,
  ] = useWatch({
    control,
    name: [
      "shipping_cost",
      "tax",
      "discount",
      "currency",
      "payment_fee",
      "cod_fee",
    ],
  });

  const selectedIds = new Set(selectedItems.map(Number));

  const selectedCartItems = cartItems.filter((item) =>
    selectedIds.has(Number(item.product_variant_id))
  );

  const currency = formCurrency || regionCurrency;

  const amount = (value: unknown): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const subtotal = roundCurrency(
    selectedCartItems.reduce(
      (sum, item) =>
        sum + amount(item.variant?.price) * amount(item.quantity),
      0
    )
  );

  const shippingAmount = amount(shippingCost);
  const taxAmount = amount(tax);
  const discountAmount = amount(discount);

  const paymentFeeAmount = amount(paymentFee);
  const codFeeAmount = amount(codFee);

  const totalAmount = roundCurrency(
    Math.max(
      0,
      subtotal +
        shippingAmount +
        taxAmount +
        paymentFeeAmount +
        codFeeAmount -
        discountAmount
    )
  );

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-busy={loading}
      className={`relative rounded-panel border border-border bg-surface
        p-6 space-y-6 shadow-xs transition-opacity duration-200
        ${loading ? "pointer-events-none" : ""}`}
    >
      <div className="flex items-center gap-2 border-b border-border pb-4">
        <ShoppingBag className="h-5 w-5 text-primary" />

        <h2
          className="text-lg font-bold text-text-primary"
          style={{
            fontFamily:
              lang === "ar"
                ? "var(--font-arabic)"
                : "var(--font-sans)",
          }}
        >
          {t("summary.title", {
            defaultValue: lang === "ar" ? "ملخص الطلب" : "Order Summary",
          })}
        </h2>
      </div>

      <CheckoutSummaryItems
        items={selectedCartItems}
        isLoading={isCartLoading}
        currency={currency}
      />

      {/* Promo Code */}
      <div className="border-t border-border pt-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Tag
              size={16}
              className={`absolute top-3 text-text-muted ${
                isRTL ? "right-3" : "left-3"
              }`}
            />

            <input
              type="text"
              placeholder={t("summary.promoPlaceholder", {
                defaultValue: lang === "ar" ? "رمز الخصم" : "Promo code",
              })}
              className={`w-full rounded-card border border-border bg-surface-secondary py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary ${
                isRTL ? "pr-9 pl-4" : "pl-9 pr-4"
              }`}
            />
          </div>

          <button
            type="button"
            className="rounded-card bg-surface-secondary border border-border px-4 py-2 text-xs font-semibold text-text-primary hover:bg-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {t("summary.apply", {
              defaultValue: lang === "ar" ? "تطبيق" : "Apply",
            })}
          </button>
        </div>
      </div>

      {/* Cost Summary */}
      <div className="border-t border-border pt-4 space-y-2.5 text-sm">
        {/* Subtotal */}
        <div className="flex justify-between text-text-secondary">
          <span>
            {t("summary.subtotal", {
              defaultValue: lang === "ar" ? "المجموع الفرعي" : "Subtotal",
            })}
          </span>

          <span className="font-semibold text-text-primary">
            {formatCurrency(subtotal, currency)}
          </span>
        </div>

        {/* Shipping */}
        <div className="flex justify-between text-text-secondary">
          <span className="flex items-center gap-1.5">
            <Truck size={14} />
            {t("summary.shipping", {
              defaultValue: lang === "ar" ? "الشحن" : "Shipping",
            })}
          </span>

          <span className="font-semibold text-text-primary">
            {isCalculating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : (
              formatCurrency(shippingAmount, currency)
            )}
          </span>
        </div>

        {paymentFeeAmount > 0 && (
          <div className="flex justify-between text-text-secondary">
            <span>{t("summary.paymentFee", "رسوم الدفع")}</span>
            <span className="font-semibold text-text-primary">
              {formatCurrency(paymentFeeAmount, currency)}
            </span>
          </div>
        )}

        {codFeeAmount > 0 && (
          <div className="flex justify-between text-text-secondary">
            <span>{t("summary.codFee", "رسوم الدفع عند الاستلام")}</span>
            <span className="font-semibold text-text-primary">
              {formatCurrency(codFeeAmount, currency)}
            </span>
          </div>
        )}

        {/* Tax */}
        {taxAmount > 0 && (
          <div className="flex justify-between text-text-secondary">
            <span>
              {t("summary.tax", {
                defaultValue: lang === "ar" ? "الضريبة" : "Tax",
              })}
            </span>

            <span className="font-semibold text-text-primary">
              {formatCurrency(taxAmount, currency)}
            </span>
          </div>
        )}

        {/* Discount */}
        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
            <span>
              {t("summary.discount", {
                defaultValue: lang === "ar" ? "الخصم" : "Discount",
              })}
            </span>

            <span className="font-semibold">
              -{formatCurrency(discountAmount, currency)}
            </span>
          </div>
        )}

        {/* Total */}
        <div className="border-t border-border pt-3 flex justify-between text-base font-bold text-text-primary">
          <span>
            {t("summary.total", {
              defaultValue: lang === "ar" ? "الإجمالي الكلي" : "Total",
            })}
          </span>

          <span className="text-primary">
            {formatCurrency(totalAmount, currency)}
          </span>
        </div>
      </div>

      <div className="rounded-card bg-surface-secondary border border-border p-3 flex items-center gap-2.5 text-xs text-text-secondary">
        <Receipt size={16} className="text-primary shrink-0" />

        <span>
          {t("summary.taxNote", {
            defaultValue:
              lang === "ar"
                ? "يتم حساب الضرائب ورسوم الشحن عند خطوات الدفع."
                : "Taxes and shipping calculated at checkout steps.",
          })}
        </span>
      </div>

      {loading && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center
            gap-3 rounded-panel bg-background/75 backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>

          <div className="space-y-1 text-center">
            <p className="text-sm font-bold text-text-primary">
              {t("summary.processing", {
                defaultValue: lang === "ar"
                  ? "جاري معالجة الطلب"
                  : "Processing order",
              })}
            </p>

            <p className="text-xs text-text-secondary">
              {t("summary.pleaseWait", {
                defaultValue: lang === "ar"
                  ? "يرجى الانتظار..."
                  : "Please wait...",
              })}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}