import { useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/Button";
import { useTranslation } from "react-i18next";
import {
  CheckCircle2,
  MapPin,
  Truck,
  CreditCard,
  Mail,
  Phone,
} from "lucide-react";
import { useLang } from "@/shared/context/LanguageContext";
import { useCart } from "@/features/cart/hooks/useCart";
import { roundCurrency } from "@/shared/utils/currency";

interface ReviewFormProps {
  onBack: () => void;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void> | void;
}

export default function ReviewForm({ onBack, onSubmit }: ReviewFormProps) {
  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();
  const {
    watch,
    formState: { isSubmitting },
  } = useFormContext();
  const { cartItems } = useCart();

  const values = watch();

  const currency = values.currency || "EGP";

  const shippingCost = Number(values.shipping_cost ?? 0);
  const paymentFee = Number(values.payment_fee ?? 0);
  const codFee = Number(values.cod_fee ?? 0);
  const tax = Number(values.tax ?? 0);
  const discount = Number(values.discount ?? 0);

  const additionalCosts = roundCurrency(shippingCost + paymentFee + codFee);

  const subtotal = roundCurrency(
    cartItems.reduce((sum, item) => {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.variant?.price ?? 0);

      const itemTotal =
        "item_total" in item
          ? Number(item.item_total)
          : unitPrice * quantity;

      return sum + (
        Number.isFinite(itemTotal) ? itemTotal : 0
      );
    }, 0)
  );

  const total = roundCurrency(
    Math.max(0, subtotal + additionalCosts + tax - discount)
  );

  const formatAmount = (amount: number) =>
    `${amount.toFixed(2)} ${currency}`;

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="space-y-6">
      <section className="rounded-panel border border-border bg-surface p-6 space-y-6 shadow-xs">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <CheckCircle2 className="h-6 w-6 text-primary shrink-0" />
          <h2 className="text-xl font-bold text-text-primary">
            {t("review.title")}
          </h2>
        </div>

        <p className="text-sm text-text-secondary">
          {t("review.subtitle")}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Contact & Shipping Address */}
          <div className="rounded-card border border-border p-4 space-y-3 bg-surface-secondary">
            <h3 className="font-bold flex items-center gap-2 text-sm text-text-primary">
              <MapPin size={16} className="text-primary shrink-0" />
              {t("review.shippingAddress")}
            </h3>

            <div className="text-xs text-text-secondary space-y-1">
              <p className="font-bold text-text-primary text-sm">
                {values.customer_name || "-"}
              </p>

              <p>{values.shipping_address || "-"}</p>

              {values.shipping_address2 && (
                <p>{values.shipping_address2}</p>
              )}

              <p>
                {values.city
                  ? typeof values.city === "object"
                    ? values.city.name
                    : values.city
                  : "-"}
              </p>

              {values.country && <p>{values.country}</p>}
            </div>

            <div className="border-t border-border pt-3 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <Mail size={14} className="shrink-0" />
                <span>{values.customer_email || "-"}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-text-secondary">
                <Phone size={14} className="shrink-0" />
                <span>{values.phone_primary || "-"}</span>
              </div>
            </div>
          </div>

          {/* Shipping Method & Payment */}
          <div className="rounded-card border border-border p-4 space-y-4 bg-surface-secondary">
            <div className="space-y-3">
              <h3 className="font-bold flex items-center gap-2 text-sm text-text-primary">
                <Truck size={16} className="text-primary shrink-0" />
                {t("review.shippingMethod")}
              </h3>

              <p className="text-xs font-semibold text-text-primary">
                {values.shipping_method_name || "-"}
              </p>

              <div className="space-y-2 text-xs text-text-secondary">
                <div className="flex justify-between gap-3">
                  <span>{t("summary.subtotal", { defaultValue: "Subtotal" })}</span>
                  <span className="font-bold text-text-primary">
                    {formatAmount(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span>{t("review.shippingCost")}</span>
                  <span className="font-bold text-text-primary">
                    {formatAmount(shippingCost)}
                  </span>
                </div>

                {paymentFee > 0 && (
                  <div className="flex justify-between gap-3">
                    <span>{t("review.paymentFee")}</span>
                    <span className="font-bold text-text-primary">
                      {formatAmount(paymentFee)}
                    </span>
                  </div>
                )}

                {codFee > 0 && (
                  <div className="flex justify-between gap-3">
                    <span>{t("review.codFee")}</span>
                    <span className="font-bold text-text-primary">
                      {formatAmount(codFee)}
                    </span>
                  </div>
                )}

                {tax > 0 && (
                  <div className="flex justify-between gap-3">
                    <span>{t("summary.tax", { defaultValue: "Tax" })}</span>
                    <span className="font-bold text-text-primary">
                      {formatAmount(tax)}
                    </span>
                  </div>
                )}

                {discount > 0 && (
                  <div className="flex justify-between gap-3 text-emerald-600 dark:text-emerald-400">
                    <span>{t("summary.discount", { defaultValue: "Discount" })}</span>
                    <span className="font-bold">
                      -{formatAmount(discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-3 border-t border-border pt-2">
                  <span className="font-bold text-text-primary">
                    إجمالي الشحن والرسوم
                  </span>
                  <span className="font-bold text-text-primary">
                    {formatAmount(additionalCosts)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 border-t border-border pt-2">
                  <span className="font-bold text-base text-text-primary">
                    {t("summary.total", { defaultValue: "Total" })}
                  </span>
                  <span className="font-bold text-base text-primary">
                    {formatAmount(total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-3 space-y-2">
              <h3 className="font-bold flex items-center gap-2 text-sm text-text-primary">
                <CreditCard size={16} className="text-primary shrink-0" />
                {t("review.paymentMethod")}
              </h3>

              <p className="text-xs font-semibold text-text-primary">
                {values.payment_method_name || values.payment_method || "-"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button
          type="button"
          variant="secondary"
          onClick={onBack}
          disabled={isSubmitting}
        >
          {t("buttons.back")}
        </Button>

        <Button
          type="submit"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? t("buttons.placingOrder")
            : t("buttons.placeOrder")}
        </Button>
      </div>
    </div>
  );
}