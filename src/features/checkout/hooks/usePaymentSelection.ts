import { useCallback, useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { usePaymentGateways } from "./usePaymentGateways";
import { useCheckoutSelection } from "./useCheckoutSelection";
import { useShippingCalculation } from "../context/ShippingCalculationContext";

import { useCart } from "@/features/cart/hooks/useCart";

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

export function usePaymentSelection() {
  const { control, setValue, getValues } = useFormContext<
    CheckoutFormInput,
    unknown,
    CheckoutFormValues
  >();

  const countryId = useWatch({ control, name: "country_id" });
  const cityId = useWatch({ control, name: "city_id" });
  const shippingRateId = useWatch({
    control,
    name: "shipping_rate_id",
  });
  const watchedGatewayId = useWatch({
    control,
    name: "payment_gateway_id",
  });

  const { gateways, loading, error } = usePaymentGateways(countryId);

  const { cartItems } = useCart();
  const { selectedItems } = useCheckoutSelection();

  const {
    calculateShipping,
    cancelCalculation,
    isCalculating,
  } = useShippingCalculation();

  const paymentRequestId = useRef(0);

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

    setValue("payment_gateway_id", "", {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [cancelCalculation, setValue]);

  const handlePaymentChange = useCallback(
    async (gatewayIdOption: string | number | null | undefined) => {
      const currentRequestId = ++paymentRequestId.current;

      if (gatewayIdOption == null || gatewayIdOption === "") {
        clearPaymentSelection();
        return;
      }

      const selectedGateway = gateways.find(
        (gateway) => String(gateway.id) === String(gatewayIdOption)
      );

      if (!selectedGateway) {
        clearPaymentSelection();
        return;
      }

      const gatewayId = Number(selectedGateway.id);
      const targetCityId = Number(cityId);
      const targetShippingRateId = Number(shippingRateId);

      if (
        !Number.isSafeInteger(gatewayId) ||
        gatewayId <= 0 ||
        !Number.isSafeInteger(targetCityId) ||
        targetCityId <= 0 ||
        !Number.isSafeInteger(targetShippingRateId) ||
        targetShippingRateId <= 0
      ) {
        clearPaymentSelection();
        return;
      }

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
        clearPaymentSelection();
        return;
      }

      setValue("payment_gateway_id", gatewayId, {
        shouldValidate: true,
        shouldDirty: true,
      });

      setValue("payment_method", selectedGateway.slug);
      setValue("payment_method_name", selectedGateway.name);
      setValue("payment_gateway_slug", selectedGateway.slug);

      setValue("payment_fee", 0);
      setValue("cod_fee", 0);

      let calculation;

      try {
        calculation = await calculateShipping({
          city_id: targetCityId,
          shipping_rate_id: targetShippingRateId,
          items,
          payment_gateway_id: gatewayId,
        });
      } catch {
        if (currentRequestId === paymentRequestId.current) {
          clearPaymentSelection();
        }

        return;
      }

      if (currentRequestId !== paymentRequestId.current) {
        return;
      }

      const isCurrentSelection =
        Number(getValues("payment_gateway_id")) === gatewayId &&
        Number(getValues("city_id")) === targetCityId &&
        Number(getValues("shipping_rate_id")) === targetShippingRateId;

      if (!isCurrentSelection) {
        return;
      }

      if (!calculation?.allowed) {
        clearPaymentSelection();
        return;
      }

      const shippingCost = parseAmount(
        calculation.customer_shipping_cost?.amount
      );

      const codFee = parseAmount(calculation.cod_fee?.amount);
      const paymentFee = parseAmount(calculation.payment_fee?.amount);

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
      gateways,
      cityId,
      shippingRateId,
      selectedItems,
      cartItems,
      calculateShipping,
      clearPaymentSelection,
      getValues,
      setValue,
    ]
  );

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