import { useCallback, useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { useCart } from "@/features/cart/hooks/useCart";
import { useShippingCalculation } from "../context/ShippingCalculationContext";
import { useCheckoutSelection } from "./useCheckoutSelection";

import type { ShippingOption } from "@/features/shipping/model/types/shipping.types";
import type {
  CheckoutFormInput,
  CheckoutFormValues,
} from "../types/checkout";

function parseAmount(value: unknown): number | null {
  if (value == null || String(value).trim() === "") {
    return null;
  }

  const amount = Number(value);

  return Number.isFinite(amount) && amount >= 0
    ? amount
    : null;
}

export function useShippingSelection() {
  const { control, setValue, getValues } = useFormContext<
    CheckoutFormInput,
    unknown,
    CheckoutFormValues
  >();

  const currentCityId = useWatch({
    control,
    name: "city_id",
  });

  const selectedShippingId = useWatch({
    control,
    name: "shipping_rate_id",
  });

  const { cartItems } = useCart();
  const { selectedItems } = useCheckoutSelection();

  const {
    calculateShipping,
    cancelCalculation,
    isCalculating,
  } = useShippingCalculation();

  const [freeShippingRateId, setFreeShippingRateId] =
    useState<number | null>(null);

  const requestId = useRef(0);

  const clearPaymentFields = useCallback(() => {
    setValue("payment_gateway_id", "", {
      shouldValidate: true,
      shouldDirty: true,
    });

    setValue("payment_method", "");
    setValue("payment_method_name", "");
    setValue("payment_gateway_slug", "");
    setValue("payment_fee", 0);
    setValue("cod_fee", 0);
  }, [setValue]);

  const clearShippingSelection = useCallback(() => {
    requestId.current++;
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

    clearPaymentFields();
  }, [cancelCalculation, clearPaymentFields, setValue]);

  const handleShippingChange = useCallback(
    async (option: ShippingOption<string> | null) => {
      const currentRequestId = ++requestId.current;

      // إلغاء أي حساب سابق.
      cancelCalculation();

      if (!option) {
        clearShippingSelection();
        return;
      }

      const targetRateId = Number(
        option.shipping_rate_id ?? option.id
      );

      if (!Number.isSafeInteger(targetRateId) || targetRateId <= 0) {
        clearShippingSelection();
        return;
      }

      // الضغط على نفس شركة الشحن يلغي الاختيار.
      if (
        selectedShippingId != null &&
        selectedShippingId !== "" &&
        Number(selectedShippingId) === targetRateId
      ) {
        clearShippingSelection();
        return;
      }

      const cityId = Number(currentCityId);

      if (!Number.isSafeInteger(cityId) || cityId <= 0) {
        clearShippingSelection();
        return;
      }

      // selectedItems يحتوي على IDs فقط.
      // بيانات الكمية تأتي من السلة الأساسية.
      const selectedIds = new Set(selectedItems.map(Number));

      const items = cartItems
        .filter((item) =>
          selectedIds.has(Number(item.product_variant_id))
        )
        .map((item) => ({
          product_variant_id: Number(item.product_variant_id),
          quantity: Number(item.quantity),
        }));

      const hasInvalidItems = items.some(
        (item) =>
          !Number.isSafeInteger(item.product_variant_id) ||
          item.product_variant_id <= 0 ||
          !Number.isSafeInteger(item.quantity) ||
          item.quantity <= 0
      );

      if (items.length === 0 || hasInvalidItems) {
        clearShippingSelection();
        return;
      }

      // تغيير شركة الشحن يبطل اختيار الدفع السابق.
      clearPaymentFields();

      setFreeShippingRateId(null);

      setValue("shipping_rate_id", targetRateId, {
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

      let calculation;

      try {
        calculation = await calculateShipping({
          city_id: cityId,
          shipping_rate_id: targetRateId,
          items,
        });
      } catch {
        if (currentRequestId === requestId.current) {
          clearShippingSelection();
        }

        return;
      }

      // تجاهل نتيجة طلب قديم.
      if (currentRequestId !== requestId.current) {
        return;
      }

      // التأكد أن المدينة والشحن لم يتغيرا أثناء الحساب.
      const isCurrentSelection =
        Number(getValues("city_id")) === cityId &&
        Number(getValues("shipping_rate_id")) === targetRateId;

      if (!isCurrentSelection) {
        return;
      }

      if (!calculation?.allowed) {
        clearShippingSelection();
        return;
      }

      const customerShippingCost =
        calculation.customer_shipping_cost;

      const fee = parseAmount(customerShippingCost?.amount);
      const currency = customerShippingCost?.currency;

      if (fee === null || !currency) {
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
    },
    [
      cancelCalculation,
      clearPaymentFields,
      clearShippingSelection,
      selectedShippingId,
      currentCityId,
      selectedItems,
      cartItems,
      calculateShipping,
      setValue,
      getValues,
    ]
  );

  // إلغاء صلاحية الطلب عند إزالة الـ Hook.
  useEffect(() => {
    return () => {
      requestId.current++;
      cancelCalculation();
    };
  }, [cancelCalculation]);

  return {
    freeShippingRateId,
    selectedShippingId,
    handleShippingChange,
    clearShippingSelection,
    isCalculating,
  };
}