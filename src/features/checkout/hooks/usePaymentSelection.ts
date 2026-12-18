import { useCallback, useEffect, useRef } from "react";
import { useFormContext } from "react-hook-form";

import { usePaymentGateways } from "./usePaymentGateways";
import { useShippingCalculation } from "../context/ShippingCalculationContext";
import { useCheckoutSelection } from "./useCheckoutSelection";

import type {
  CheckoutFormInput,
  CheckoutFormValues,
} from "../types/checkout";


function parseAmount(value: unknown): number | null {
  if (
    value == null ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }

  return amount;
}

export function usePaymentSelection() {
  const {
    watch,
    setValue,
    getValues,
  } = useFormContext<
    CheckoutFormInput,
    unknown,
    CheckoutFormValues
  >();

  const {
    gateways,
    loading,
    error,
  } = usePaymentGateways(watch("country_id"));

  const { selectedItems } = useCheckoutSelection();

  const {
    calculateShipping,
    cancelCalculation,
    isCalculating,
  } = useShippingCalculation();

  const paymentRequestId = useRef(0);

  const currentCityId = watch("city_id");
  const selectedShippingId = watch("shipping_rate_id");
  const watchedGatewayId = watch("payment_gateway_id");

  const selectedGatewayId =
    typeof watchedGatewayId === "string" ||
    typeof watchedGatewayId === "number"
      ? watchedGatewayId
      : null;

  const clearPaymentSelection = useCallback(() => {
    paymentRequestId.current++;
    cancelCalculation();

    setValue("payment_method", "");
    setValue("payment_method_name", "");
    setValue("payment_gateway_slug", "");
    setValue("payment_fee", 0);
    setValue("cod_fee", 0);
    setValue("shipping_cost", 0);

    setValue("payment_gateway_id", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [cancelCalculation, setValue]);

  const handlePaymentChange = useCallback(
    async (
      gatewayIdOption: string | number | null | undefined
    ) => {
      const currentRequestId = ++paymentRequestId.current;

      // إلغاء الحساب السابق قبل بدء الحساب الجديد.
      cancelCalculation();

      if (
        gatewayIdOption == null ||
        gatewayIdOption === ""
      ) {
        clearPaymentSelection();
        return;
      }

      const selectedGateway = gateways.find(
        (gateway) =>
          String(gateway.id) === String(gatewayIdOption)
      );

      if (!selectedGateway) {
        clearPaymentSelection();
        return;
      }

      const gatewayId = Number(selectedGateway.id);
      const cityId = Number(currentCityId);
      const shippingRateId = Number(selectedShippingId);

      if (
        !Number.isSafeInteger(gatewayId) ||
        gatewayId <= 0 ||
        !Number.isSafeInteger(cityId) ||
        cityId <= 0 ||
        !Number.isSafeInteger(shippingRateId) ||
        shippingRateId <= 0
      ) {
        clearPaymentSelection();
        return;
      }

      const items = selectedItems.map((item) => ({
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
        clearPaymentSelection();
        return;
      }

      // تحديث الاختيار ومسح رسوم الحساب السابق.
      setValue("payment_gateway_id", gatewayId, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("payment_method", selectedGateway.slug);
      setValue("payment_method_name", selectedGateway.name);
      setValue("payment_gateway_slug", selectedGateway.slug);

      setValue("shipping_cost", 0);
      setValue("payment_fee", 0);
      setValue("cod_fee", 0);

      const calculation = await calculateShipping({
        city_id: cityId,
        shipping_rate_id: shippingRateId,
        items,
        payment_gateway_id: gatewayId,
      });

      // تجاهل نتيجة أي طلب قديم.
      if (currentRequestId !== paymentRequestId.current) {
        return;
      }

      const isCurrentSelection =
        Number(getValues("payment_gateway_id")) === gatewayId &&
        Number(getValues("city_id")) === cityId &&
        Number(getValues("shipping_rate_id")) === shippingRateId;

      if (!isCurrentSelection) {
        return;
      }

      if (!calculation || !calculation.allowed) {
        clearPaymentSelection();
        return;
      }

      const shippingCost = parseAmount(
        calculation.customer_shipping_cost?.amount
      );

      const codFee = parseAmount(
        calculation.cod_fee?.amount
      );

      const paymentFee = parseAmount(
        calculation.payment_fee?.amount
      );

      if (
        shippingCost === null ||
        codFee === null ||
        paymentFee === null
      ) {
        clearPaymentSelection();
        return;
      }

      setValue("shipping_cost", shippingCost, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("cod_fee", codFee, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("payment_fee", paymentFee, {
        shouldValidate: true,
        shouldDirty: true,
      });
    },
    [
      cancelCalculation,
      clearPaymentSelection,
      gateways,
      currentCityId,
      selectedShippingId,
      selectedItems,
      calculateShipping,
      getValues,
      setValue,
    ]
  );

  // إلغاء الطلب عند إزالة الـ Hook من الشجرة.
  useEffect(() => {
    return () => {
      paymentRequestId.current++;
      cancelCalculation();
    };
  }, [cancelCalculation]);

  return {
    gateways,
    loading,
    error,
    selectedGatewayId,
    isCalculating,
    handlePaymentChange,
    clearPaymentSelection,
  };
}