import { useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/Button";
import { useTranslation } from "react-i18next";

import { useCart } from "@/pages/Cart/hook/useCart";
import ShippingMethod from "../components/ShippingMethod";
import { shippingService } from "@/services/shippingService";
import type { ShippingOption } from "@/features/shipping/model/types/shipping.types";
import { useLang } from "@/shared/context/LanguageContext";

interface ShippingMethodFormProps {
  onNext: () => void;
  onBack: () => void;
}

export default function ShippingMethodForm({ onNext, onBack }: ShippingMethodFormProps) {
  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();
  const { watch, setValue, formState: { errors } } = useFormContext();

  const currentCityId = watch("city_id");
  const selectedShippingId = watch("shipping_rate_id");
  const { cartItems } = useCart();

  const clearShippingSelection = () => {
    setValue("shipping_rate_id", "", {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("shipping_cost", 0, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("shipping_method_name", "", {
      shouldValidate: true,
    });
  };

  const handleShippingChange = async (option: ShippingOption | null) => {
    if (!option) {
      setValue("shipping_rate_id", 0, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setValue("shipping_cost", 0, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setValue("shipping_method_name", "", {
        shouldValidate: true,
      });
      return;
    }

    const targetRateId = option.shipping_rate_id ?? option.id;

    // Check for deselection before updating the selected ID
    if (
      selectedShippingId != null &&
      selectedShippingId !== "" &&
      String(selectedShippingId) === String(targetRateId)
    ) {
      setValue("shipping_rate_id", "", {
        shouldValidate: true,
        shouldDirty: true,
      });
      setValue("shipping_cost", 0, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setValue("shipping_method_name", "", {
        shouldValidate: true,
      });
      return;
    }

    // Set the selected rate before awaiting the calculation
    setValue("shipping_rate_id", Number(targetRateId), {
      shouldValidate: true,
      shouldDirty: true,
    });

    const items = cartItems?.map(item => ({
      product_variant_id: item.product_variant_id ?? item.id,
      quantity: item.quantity,
    })) ?? [];

    const calculation = await shippingService.calculateShipping({
      city_id: Number(currentCityId),
      shipping_rate_id: Number(targetRateId),
      items,
    }).catch((err) => {
      console.error("Calculate shipping error:", err);
      return null;
    });

    if (!calculation || !calculation.allowed) {
      clearShippingSelection();
      return;
    }

    const customerShippingCost =
      calculation.customer_total_shipping_cost ??
      calculation.customer_shipping_cost;

    if (!customerShippingCost) {
      console.error("Missing customer shipping cost:", calculation);
      clearShippingSelection();
      return;
    }

    const fee = Number(customerShippingCost.amount);
    const calculationCurrency = customerShippingCost.currency;

    if (!Number.isFinite(fee) || !calculationCurrency) {
      console.error("Invalid shipping calculation:", calculation);
      clearShippingSelection();
      return;
    }

    const shippingName = option.name ?? `Shipping Method #${targetRateId}`;

    setValue("shipping_cost", fee, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("currency", calculationCurrency, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("shipping_method_name", shippingName, {
      shouldValidate: true,
    });

    if (!calculation) {
      // فشل الحساب: لا تعتمد على سعر قديم أو تخميني
      setValue("shipping_rate_id", "", {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("shipping_cost", 0, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("shipping_method_name", "", {
        shouldValidate: true,
      });

      return;
    }

    if (!calculation.allowed) {
      setValue("shipping_rate_id", "", {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("shipping_cost", 0, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("shipping_method_name", "", {
        shouldValidate: true,
      });

      return;
    }

    const customerShippingAmount =
      calculation.customer_total_shipping_cost?.amount ??
      calculation.customer_shipping_cost?.amount;

    if (customerShippingAmount == null || !calculationCurrency) {
      console.error("Invalid shipping calculation response:", calculation);
      return;
    }

    if (!Number.isFinite(fee)) {
      console.error("Invalid shipping fee:", customerShippingAmount);
      return;
    }

    setValue("shipping_cost", fee, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("currency", calculationCurrency, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("shipping_method_name", shippingName, {
      shouldValidate: true,
    });

  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="space-y-6">
      <ShippingMethod
        cityId={currentCityId}
        value={selectedShippingId}
        onChange={handleShippingChange}
      />

      {errors.shipping_rate_id && (
        <p className="text-xs text-red-600 dark:text-red-400 font-medium px-1">
          {String(errors.shipping_rate_id.message)}
        </p>
      )}

      <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
        <Button type="button" variant="secondary" onClick={onBack}>
          {t("buttons.back")}
        </Button>

        <Button
          type="button"
          onClick={onNext}
          disabled={!selectedShippingId}
        >
          {t("buttons.continueToPayment")}
        </Button>
      </div>
    </div>
  );
}