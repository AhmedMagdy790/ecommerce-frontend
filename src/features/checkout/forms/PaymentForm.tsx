import { useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/Button";
import { useTranslation } from "react-i18next";
import {
  CreditCard,
  Wallet,
  Banknote,
  ShieldCheck,
} from "lucide-react";

import { RadioGroup, type RadioOption } from "@/shared/components/RadioGroup";
import { useLang } from "@/shared/context/LanguageContext";
import { usePaymentSelection } from "../hooks/usePaymentSelection";

import type {
  CheckoutFormInput,
  CheckoutFormValues,
} from "../types/checkout";

interface PaymentFormProps {
  onNext: () => void;
  onBack: () => void;
}

export default function PaymentForm({
  onNext,
  onBack,
}: PaymentFormProps) {
  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();

  const {
    register,
    formState: { errors },
  } = useFormContext<
    CheckoutFormInput,
    unknown,
    CheckoutFormValues
  >();

  const {
    gateways,
    loading,
    error: gatewayError,
    selectedGatewayId,
    isCalculating,
    handlePaymentChange,
  } = usePaymentSelection();


  const getGatewayIcon = (slug: string) => {
    switch (slug?.toLowerCase()) {
      case "card":
      case "stripe":
      case "paymob":
        return <CreditCard size={22} />;

      case "cod":
      case "cash":
        return <Banknote size={22} />;

      default:
        return <Wallet size={22} />;
    }
  };

  const radioOptions: RadioOption[] = gateways.map((gateway) => ({
    value: gateway.id,
    label: gateway.name,
    description:
      gateway.description || t("payment.methods.defaultDesc"),
    icon: getGatewayIcon(gateway.slug),
    originalObject: gateway,
  }));

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="rounded-panel border border-border bg-surface p-6 space-y-6 shadow-xs"
    >
      <div className="flex items-center justify-between border-b border-border pb-4">
        <h2 className="text-xl font-bold text-text-primary">
          {t("payment.title")}
        </h2>

        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          <ShieldCheck size={16} className="text-primary" />
          <span>{t("payment.secure")}</span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 py-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 w-full animate-pulse rounded-card bg-surface-secondary border border-border"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {gatewayError && (
            <p className="text-xs text-red-600 dark:text-red-400 px-1 font-medium">
              {gatewayError}
            </p>
          )}

          <RadioGroup
            name="payment_gateway_id"
            options={radioOptions}
            value={selectedGatewayId}
            allowDeselect
            onChange={handlePaymentChange}
          />
        </div>
      )}

      {errors.payment_gateway_id && (
        <p className="text-xs text-red-600 dark:text-red-400 font-medium px-1">
          {String(errors.payment_gateway_id.message)}
        </p>
      )}

      <div>
        <label className="block text-sm font-semibold text-text-primary mb-1.5">
          {t("payment.notes")}
        </label>

        <textarea
          {...register("notes")}
          rows={3}
          className="w-full rounded-card border border-border bg-surface-secondary px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
          placeholder={t("payment.notesPlaceholder")}
        />

        {errors.notes && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">
            {String(errors.notes.message)}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button type="button" variant="secondary" onClick={onBack}>
          {t("buttons.back")}
        </Button>

        <Button
          type="button"
          onClick={onNext}
          disabled={!selectedGatewayId || loading || isCalculating}
        >
          {isCalculating
            ? t("shipping.calculating")
            : t("buttons.reviewOrder")}
        </Button>
      </div>
    </section>
  );
}