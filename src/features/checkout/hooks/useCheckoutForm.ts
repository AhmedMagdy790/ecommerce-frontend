import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  checkoutFormSchema,
  type CheckoutFormValues,
  type CheckoutFormInput,
} from "../types/checkout";

import { useRegion } from "@/shared/context/RegionContext";
import { useCheckoutSelection } from "@/features/checkout/hooks/useCheckoutSelection";

export function useCheckoutForm() {
  const { selectedItems } = useCheckoutSelection();
  const { selectedCountry, isLoading } = useRegion();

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
      items: selectedItems.map((item) => ({
        product_variant_id: Number(item.product_variant_id),
        quantity: Number(item.quantity),
      })),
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
    const formattedItems = selectedItems.map((item) => ({
      product_variant_id: Number(item.product_variant_id),
      quantity: Number(item.quantity),
    }));

    setValue("items", formattedItems, {
      shouldValidate: true,
    });
  }, [selectedItems, setValue]);

  return form;
}