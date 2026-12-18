import { useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { Button } from "@/shared/components/Button";
import { useLang } from "@/shared/context/LanguageContext";

import ShippingMethod from "../components/ShippingMethod";
import { useShippingSelection } from "../hooks/useShippingSelection";

interface ShippingMethodFormProps {
  onNext: () => void;
  onBack: () => void;
}

export default function ShippingMethodForm({
  onNext,
  onBack,
}: ShippingMethodFormProps) {
  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();

  const { control, formState: { errors } } = useFormContext();

  const cityId = useWatch({
    control,
    name: "city_id",
  });

  const {
    freeShippingRateId,
    selectedShippingId,
    handleShippingChange,
    isCalculating,
  } = useShippingSelection();

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="space-y-6">
      <ShippingMethod
        cityId={cityId}
        value={selectedShippingId}
        freeShippingRateId={freeShippingRateId}
        onChange={handleShippingChange}
      />

      {errors.shipping_rate_id && (
        <p className="px-1 text-xs font-medium text-red-600 dark:text-red-400">
          {String(errors.shipping_rate_id.message)}
        </p>
      )}

      <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
        <Button type="button" variant="secondary" onClick={onBack}>
          {t("buttons.back")}
        </Button>

        <Button
          type="button"
          onClick={onNext}
          disabled={!selectedShippingId || isCalculating}
        >
          {t(isCalculating ? "shipping.calculating" : "buttons.continueToPayment")}
        </Button>
      </div>
    </div>
  );
}