import { useFormContext } from "react-hook-form";
import { Button } from "@/shared/components/Button";
import { useTranslation } from "react-i18next";

import { useCart } from "@/features/cart/hooks/useCart";
import ShippingMethod from "../components/ShippingMethod";
import type { ShippingOption } from "@/features/shipping/model/types/shipping.types";
import { useLang } from "@/shared/context/LanguageContext";
import { useState } from "react";
import { useShippingCalculation } from "../context/ShippingCalculationContext";

interface ShippingMethodFormProps {
  onNext: () => void;
  onBack: () => void;
}

export default function ShippingMethodForm({ onNext, onBack }: ShippingMethodFormProps) {
  const { t } = useTranslation("checkout");
  const { isRTL } = useLang();
  const [freeShippingRateId, setFreeShippingRateId] =
    useState<number | null>(null);
  const { watch, setValue, formState: { errors } } = useFormContext();

  const currentCityId = watch("city_id");
  const selectedShippingId = watch("shipping_rate_id");
  const { cartItems } = useCart();


  const {
    calculateShipping,
    cancelCalculation,
    isCalculating,
  } = useShippingCalculation();

  const clearShippingSelection = () => {
    cancelCalculation();
    setFreeShippingRateId(null);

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
      clearShippingSelection();
      return;
    }

    const targetRateId = Number(option.shipping_rate_id ?? option.id);

    // إلغاء الاختيار الحالي
    if (
      selectedShippingId != null &&
      selectedShippingId !== "" &&
      Number(selectedShippingId) === targetRateId
    ) {
      clearShippingSelection();
      return;
    }

    const cityId = Number(currentCityId);

    if (!Number.isFinite(cityId) || cityId <= 0) {
      clearShippingSelection();
      return;
    }

    // لا نعرض حالة الشحن المجاني القديمة أثناء الحساب الجديد
    setFreeShippingRateId(null);

    setValue("shipping_rate_id", targetRateId, {
      shouldValidate: true,
      shouldDirty: true,
    });

    const items = cartItems.map((item) => {
      const productVariantId = Number(item.product_variant_id);

      if (!Number.isSafeInteger(productVariantId) || productVariantId <= 0) {
        throw new Error("Invalid product variant ID.");
      }

      return {
        product_variant_id: productVariantId,
        quantity: item.quantity,
      };
    });

    const calculation = await calculateShipping({
      city_id: cityId,
      shipping_rate_id: targetRateId,
      items,
    });

    // قد تكون نتيجة طلب قديم تم تجاهلها
    if (!calculation) {
      setValue("shipping_cost", 0, { shouldValidate: true });
      setValue("shipping_method_name", "", { shouldValidate: true });
      return;
    }

    if (!calculation.allowed) {
      clearShippingSelection();
      return;
    }

    const customerShippingCost = calculation.customer_shipping_cost;

    if (!customerShippingCost) {
      clearShippingSelection();
      return;
    }

    const fee = Number(customerShippingCost.amount);
    const currency = customerShippingCost.currency;

    if (!Number.isFinite(fee) || !currency) {
      clearShippingSelection();
      return;
    }

    setValue("shipping_cost", fee, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("currency", currency, {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue(
      "shipping_method_name",
      option.name ?? `Shipping Method #${targetRateId}`,
      { shouldValidate: true }
    );

    setFreeShippingRateId(
      calculation.is_free_shipping ? targetRateId : null
    );
  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="space-y-6">
      <ShippingMethod
        cityId={currentCityId}
        value={selectedShippingId}
        freeShippingRateId={freeShippingRateId}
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
          disabled={!selectedShippingId || isCalculating}
        >
          {isCalculating
            ? t("shipping.calculating")
            : t("buttons.continueToPayment")}
        </Button>
      </div>
    </div>
  );
}