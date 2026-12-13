import { useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/Button";
import { useTranslation } from "react-i18next";
import { CreditCard, Wallet, Banknote, ShieldCheck } from "lucide-react";
import { usePaymentGateways } from "../hooks/usePaymentGateways";
import { useCart } from "@/features/cart/hooks/useCart";
import { RadioGroup, type RadioOption } from "@/shared/components/RadioGroup";
import { useLang } from "@/shared/context/LanguageContext";
import { useShippingCalculation } from "../context/ShippingCalculationContext";

interface PaymentFormProps {
  onNext: () => void;
  onBack: () => void;
}

export default function PaymentForm({ onNext, onBack }: PaymentFormProps) {

  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();
  const { register, watch, setValue, formState: { errors } } = useFormContext();
  const { gateways, loading, error: gatewayError } = usePaymentGateways(watch("country_id"));

  const currentCityId = watch("city_id");
  const selectedShippingId = watch("shipping_rate_id");
  const selectedGatewayId = watch("payment_gateway_id");
  
  const { cartItems } = useCart();

  const {
    calculateShipping,
    isCalculating,
  } = useShippingCalculation();

  const clearPaymentSelection = () => {
    setValue("payment_gateway_id", "", { shouldValidate: true });
    setValue("payment_method", "", { shouldValidate: true });
    setValue("payment_method_name", "", { shouldValidate: true });
    setValue("payment_gateway_slug", "", { shouldValidate: true });

    setValue("payment_fee", 0, { shouldValidate: true });
    setValue("cod_fee", 0, { shouldValidate: true });
  };

  const handlePaymentChange = async (gatewayIdOption: unknown) => {
    if (!gatewayIdOption) {
      clearPaymentSelection();
      return;
    }

    const selectedGateway = gateways.find(
      (gateway) =>
        String(gateway.id) === String(gatewayIdOption) ||
        String(gateway.slug) === String(gatewayIdOption)
    );

    if (!selectedGateway) return;

    const gatewayId = Number(selectedGateway.id);
    const gatewaySlug = selectedGateway.slug;

    const cityId = Number(currentCityId);
    const shippingRateId = Number(selectedShippingId);

    if (
      !Number.isFinite(cityId) ||
      cityId <= 0 ||
      !Number.isFinite(shippingRateId) ||
      shippingRateId <= 0
    ) {
      return;
    }

    setValue("payment_gateway_id", gatewayId, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("payment_method", gatewaySlug, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("payment_method_name", selectedGateway.name, {
      shouldValidate: true,
    });

    setValue("payment_gateway_slug", gatewaySlug, {
      shouldValidate: true,
    });

    // لا نحتفظ برسوم البوابة السابقة أثناء الحساب
    setValue("payment_fee", 0);
    setValue("cod_fee", 0);

    const items = cartItems.map((item) => ({
      product_variant_id: Number(item.product_variant_id),
      quantity: item.quantity,
    }));

    const hasInvalidItems = items.some(
      (item) =>
        !Number.isSafeInteger(item.product_variant_id) ||
        item.product_variant_id <= 0 ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
    );

    if (hasInvalidItems) {
      clearPaymentSelection();
      return;
    }

    const calculation = await calculateShipping({
      city_id: cityId,
      shipping_rate_id: shippingRateId,
      items,
      payment_gateway_id: gatewayId,
    });

    if (!calculation || !calculation.allowed) {
      clearPaymentSelection();
      return;
    }

    const paymentFee = Number(
      calculation.payment_fee?.amount ??
      calculation.breakdown?.payment_fee?.amount ??
      0
    );

    const codFee = Number(
      calculation.cod_fee?.amount ??
      calculation.breakdown?.cod_fee?.amount ??
      0
    );

    const shippingCost = Number(
      calculation.customer_shipping_cost?.amount
    );

    if (
      !Number.isFinite(paymentFee) ||
      !Number.isFinite(codFee) ||
      !Number.isFinite(shippingCost)
    ) {
      clearPaymentSelection();
      return;
    }

    setValue("shipping_cost", shippingCost, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("payment_fee", paymentFee, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("cod_fee", codFee, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };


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

  const radioOptions: RadioOption[] = gateways.map((g) => {
    const labelText = g.name;
    const descText = g.description || t("payment.methods.defaultDesc");

    return {
      value: g.id,
      label: labelText,
      description: descText,
      icon: getGatewayIcon(g.slug),
      originalObject: g,
    };
  });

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
          <span>
            {t("payment.secure")}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 py-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 w-full animate-pulse rounded-card bg-surface-secondary border border-border" />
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
            allowDeselect={true}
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