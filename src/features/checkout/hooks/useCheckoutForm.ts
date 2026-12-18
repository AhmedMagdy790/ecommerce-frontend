import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  checkoutFormSchema,
  type CheckoutFormValues,
  type CheckoutFormInput,
} from "../types/checkout";

import { useRegion } from "@/shared/context/RegionContext";
import { useCheckoutSelection } from "@/features/checkout/hooks/useCheckoutSelection";
import { useCart } from "@/features/cart/hooks/useCart";

export function useCheckoutForm() {
  const { selectedItems } = useCheckoutSelection();
  const { cartItems } = useCart();
  const { selectedCountry, isLoading } = useRegion();

  const selectedIds = useMemo(
    () => new Set(selectedItems),
    [selectedItems]
  );

  const checkoutItems = useMemo(
    () =>
      cartItems
        .filter((item) =>
          selectedIds.has(Number(item.product_variant_id))
        )
        .map((item) => ({
          product_variant_id: Number(item.product_variant_id),
          quantity: Number(item.quantity),
        })),
    [cartItems, selectedIds]
  );

  const form = useForm<CheckoutFormInput, unknown, CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    mode: "onChange",
    defaultValues: {
      idempotency_key: crypto.randomUUID(),
      customer_name: "",
      phone_primary: "",
      phone_secondary: "",
      shipping_address2: "",
      customer_email: "",
      shipping_address: "",
      city_id: undefined,
      shipping_rate_id: undefined,
      payment_gateway_id: "",
      items: [],
      coupon_code: "",
      notes: "",
    },
  });

  const { setValue } = form;

  useEffect(() => {
    if (!isLoading && selectedCountry) {
      setValue("country_id", selectedCountry.id, {
        shouldValidate: false,
      });
    }
  }, [selectedCountry, isLoading, setValue]);

  useEffect(() => {
    setValue("items", checkoutItems, {
      shouldValidate: true,
    });
  }, [checkoutItems, setValue]);

  return form;
}