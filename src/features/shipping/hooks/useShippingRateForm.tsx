import { useEffect, useMemo, useRef } from "react";
import { useForm, type Path } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  shippingRateSchema,
  type ShippingRateFormData,
  type ShippingRateFormInput,
} from "../model/schema/shippingRateSchema";

import { useShippingRateStore } from "../model/store/shippingRate.store";
import { handleServerErrors } from "@/shared/utils/handleServerError";

import type { ShippingRate } from "../model/types/rate.types";
import shippingRateAdapter from "../adapters/shipping-rate.adapter";
import type { TranslatedText } from "@/shared/types/types";

import { shippingRateDefaultValues } from "../dashboard/constants/shippingRateFormDefault";
import { mapShippingRateToForm } from "../dashboard/mappers/mapShippingRateForm";

export const useShippingRateForm = (
  initialData?: ShippingRate<TranslatedText> | null,
  closeModal?: () => void,
  isOpen?: boolean
) => {
  const {
    create,
    update,
    isSubmitting,
    submitError,
    clearErrors,
    bulkStore,
    isBulkSubmitting,
    bulkStoreError,
  } = useShippingRateStore();

  const initializedKeyRef = useRef<string | null>(null);

  const methods = useForm<
    ShippingRateFormInput,
    unknown,
    ShippingRateFormData
  >({
    resolver: zodResolver(shippingRateSchema),
    defaultValues: shippingRateDefaultValues,
  });

  const { reset, handleSubmit, setError } = methods;

  const isEditMode = Boolean(initialData?.id);

  const modalSessionKey = isOpen
    ? `edit-${initialData?.id ?? "new"}`
    : "closed";

  const sanitizedInitialValues = useMemo(
    () =>
      initialData
        ? mapShippingRateToForm(initialData)
        : shippingRateDefaultValues,
    [initialData]
  );

  useEffect(() => {
    if (!isOpen) {
      initializedKeyRef.current = null;
      return;
    }

    if (initializedKeyRef.current === modalSessionKey) return;

    initializedKeyRef.current = modalSessionKey;

    const nextValues = isEditMode
      ? sanitizedInitialValues
      : shippingRateDefaultValues;

    clearErrors();
    reset(nextValues);
  }, [
    isOpen,
    modalSessionKey,
    isEditMode,
    sanitizedInitialValues,
    clearErrors,
    reset,
  ]);

  const submitRate = async (formData: ShippingRateFormData) => {
    if (isEditMode ? isSubmitting : isSubmitting || isBulkSubmitting) {
      return;
    }

    try {
      if (isEditMode && initialData?.id) {
        // Edit: مدينة واحدة فقط
        const payload = shippingRateAdapter.toUpdateDto(formData);
        await update(initialData.id, payload);
      } else if (formData.city_ids?.length) {
        // Bulk: عدة مدن
        const payload = shippingRateAdapter.toBulkCreateDto(formData);
        await bulkStore(payload);
      } else {
        // Single: مدينة واحدة
        const payload = shippingRateAdapter.toCreateDto(formData);
        await create(payload);
      }

      reset(shippingRateDefaultValues);
      closeModal?.();
    } catch (error: unknown) {
      handleServerErrors(error, setError, [
        "country_id" as Path<ShippingRateFormInput>,
        "city_id" as Path<ShippingRateFormInput>,
        "city_ids" as Path<ShippingRateFormInput>,
        "shipping_courier_id" as Path<ShippingRateFormInput>,
        "shipping_fee" as Path<ShippingRateFormInput>,
        "estimated_delivery_from" as Path<ShippingRateFormInput>,
        "estimated_delivery_to" as Path<ShippingRateFormInput>,
        "cod_fee" as Path<ShippingRateFormInput>,
        "base_cost" as Path<ShippingRateFormInput>,
        "base_weight" as Path<ShippingRateFormInput>,
        "extra_per_kg" as Path<ShippingRateFormInput>,
        "max_weight" as Path<ShippingRateFormInput>,
        "free_shipping_threshold" as Path<ShippingRateFormInput>,
        "is_active" as Path<ShippingRateFormInput>,
      ]);
    }
  };

  return {
    methods,
    onSubmit: handleSubmit(submitRate),

    isEditMode,

    isSubmitting,
    submitError,

    isBulkSubmitting,
    bulkStoreError,
  };
};