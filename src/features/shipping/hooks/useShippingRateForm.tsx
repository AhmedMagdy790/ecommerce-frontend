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
  isOpen?: boolean,
  defaultCourierId?: number | string | null,
  onSaved?: (courierId?: number | string | null) => void | Promise<void>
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

  const parsedDefaultCourierId = useMemo(() => {
    if (defaultCourierId == null || defaultCourierId === "") return 0;
    const n = Number(defaultCourierId);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [defaultCourierId]);

  const modalSessionKey = isOpen
    ? `edit-${initialData?.id ?? "new"}-${parsedDefaultCourierId}`
    : "closed";

  const sanitizedInitialValues = useMemo(
    () =>
      initialData
        ? mapShippingRateToForm(initialData)
        : {
            ...shippingRateDefaultValues,
            ...(parsedDefaultCourierId
              ? { shipping_courier_id: parsedDefaultCourierId }
              : {}),
          },
    [initialData, parsedDefaultCourierId]
  );

  useEffect(() => {
    if (!isOpen) {
      initializedKeyRef.current = null;
      return;
    }

    if (initializedKeyRef.current === modalSessionKey) return;

    initializedKeyRef.current = modalSessionKey;

    clearErrors();
    reset(sanitizedInitialValues);
  }, [isOpen, modalSessionKey, sanitizedInitialValues, clearErrors, reset]);

  const submitRate = async (formData: ShippingRateFormData) => {
    if (isEditMode ? isSubmitting : isSubmitting || isBulkSubmitting) {
      return;
    }

    try {
      let targetCourierId: number | string | undefined = formData.shipping_courier_id;

      if (isEditMode && initialData?.id) {
        const payload = shippingRateAdapter.toUpdateDto(formData);
        await update(initialData.id, payload);
        targetCourierId =
          (payload as { shipping_courier_id?: number | string }).shipping_courier_id ??
          initialData.shipping_courier_id ??
          targetCourierId;
      } else if (formData.city_ids?.length) {
        const payload = shippingRateAdapter.toBulkCreateDto(formData);
        await bulkStore(payload);
        targetCourierId =
          (payload as { shipping_courier_id?: number | string }).shipping_courier_id ??
          targetCourierId;
      } else {
        const payload = shippingRateAdapter.toCreateDto(formData);
        await create(payload);
        targetCourierId =
          (payload as { shipping_courier_id?: number | string }).shipping_courier_id ??
          targetCourierId;
      }

      reset(shippingRateDefaultValues);
      closeModal?.();
      await onSaved?.(targetCourierId);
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