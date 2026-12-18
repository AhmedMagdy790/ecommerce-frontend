// src/components/Checkout/ShippingMethod.tsx

import { Truck, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useShippingOptions } from "@/features/checkout/hooks/useShippingOptions";
import { RadioGroup, type RadioOption } from "@/shared/components/RadioGroup";
import type { ShippingOption } from "@/features/shipping/model/types/shipping.types";
import { useLang } from "@/shared/context/LanguageContext";

interface ShippingMethodProps {
  cityId?: number | string;
  value?: number | string | null;
  freeShippingRateId?: number | null;
  onChange: (option: ShippingOption<string> | null) => void;
}

export default function ShippingMethod({
  cityId,
  value,
  freeShippingRateId,
  onChange,
}: ShippingMethodProps) {
  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();
  const { options, loading, error } = useShippingOptions(cityId);

  if (!cityId) {
    return (
      <section
        dir={isRTL ? "rtl" : "ltr"}
        className="rounded-panel border border-border bg-surface p-6 shadow-xs"
      >
        <h2 className="mb-4 text-xl font-bold text-text-primary">
          {t("shipping.title")}
        </h2>
        <p className="text-sm text-text-secondary">
          {t("shipping.selectCityFirst")}
        </p>
      </section>
    );
  }

  if (loading) {
    return (
      <section
        dir={isRTL ? "rtl" : "ltr"}
        className="rounded-panel border border-border bg-surface p-6 shadow-xs"
      >
        <h2 className="mb-6 text-xl font-bold text-text-primary">
          {t("shipping.title")}
        </h2>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        dir={isRTL ? "rtl" : "ltr"}
        className="rounded-panel border border-border bg-surface p-6 shadow-xs"
      >
        <h2 className="mb-4 text-xl font-bold text-text-primary">
          {t("shipping.title")}
        </h2>
        <p className="text-sm text-red-600 dark:text-red-400 font-medium">{error}</p>
      </section>
    );
  }

  const radioOptions: RadioOption[] = options.map((option) => {
    const optionId = option.shipping_rate_id ?? option.id;
    const isFreeShipping =
      Number(freeShippingRateId) === Number(optionId);

    const cost = Number(option.cost);

    const deliveryFrom = option.delivery?.from;
    const deliveryTo = option.delivery?.to;

    const days =
      deliveryFrom === deliveryTo
        ? deliveryFrom
        : `${deliveryFrom} - ${deliveryTo}`;

    return {
      value: optionId,
      label: (
        <div className="flex items-center justify-between w-full gap-4">
          <div className="flex items-center gap-3">
            <div className="text-primary p-2 rounded-card bg-surface-secondary border border-border">
              <Truck size={20} />
            </div>

            <span className="font-semibold text-text-primary">
              {option.name}
            </span>
          </div>

          <span className="font-bold text-text-primary">
            {isFreeShipping
              ? t("shipping.free")
              : Number.isFinite(cost)
                ? `${option.currency} ${cost.toFixed(2)}`
                : ""}
          </span>
        </div>
      ),
      description: t("shipping.estimatedDays", { days }),
    };
  });

  const handleRadioChange = (selectedId: string | number) => {
    const matchedOption = options.find((option) =>
      String(option.shipping_rate_id ?? option.id) === String(selectedId),
    );

    if (!matchedOption) {
      onChange(null);
      return;
    }

    if (
      value != null &&
      String(value) === String(selectedId)
    ) {
      onChange(null);
      return;
    }

    onChange(matchedOption);
  };

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="rounded-panel border border-border bg-surface p-6 shadow-xs"
    >
      <h2 className="mb-6 text-xl font-bold text-text-primary border-b border-border pb-4">
        {t("shipping.title")}
      </h2>

      {options.length === 0 ? (
        <p className="text-sm text-text-secondary">
          {t("shipping.noOptions")}
        </p>
      ) : (
        <RadioGroup
          name="shippingMethod"
          options={radioOptions}
          value={value}
          onChange={handleRadioChange}
          allowDeselect={true}
        />
      )}
    </section>
  );
}