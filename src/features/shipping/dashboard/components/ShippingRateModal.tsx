// src/features/shipping/components/ShippingRateModal.tsx

import { useCallback, useMemo, useRef, useState } from "react";
import { Controller } from "react-hook-form";
import { Clock, DollarSign, Truck, Weight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import { Input } from "@/shared/components/ui/Input";
import BaseModel from "@/shared/components/BaseModal";
import { type IModal, type TranslatedText } from "@/shared/types/types";
import CustomSelect from "@/shared/components/CustomSelect";
import { ActionButtons } from "@/shared/components/ActionButtons";
import type { ShippingRate } from "../../model/types/rate.types";
import { useShippingRateForm } from "../../hooks/useShippingRateForm";
import { useShippingRateOptions } from "../../hooks/useShippingRateOptions";
import ShippingLocationFields from "./ShippingLocationFields";

interface IShippingRateModal extends IModal {
  rate?: ShippingRate<TranslatedText> | null;
  defaultCourierId?: number | string | null;
}

export default function ShippingRateModal({
  isOpen,
  closeModal,
  rate,
  defaultCourierId,
}: IShippingRateModal) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const formRef = useRef<HTMLFormElement>(null);

  const initialCountryId = rate?.city?.country_id ?? rate?.country?.id ?? null;
  const [selectedCountryId, setSelectedCountryId] = useState<number | null>(
    initialCountryId,
  );
  const [isBulkCities, setIsBulkCities] = useState(false);


  const handleSaved = useCallback(
    async (savedCourierId?: number | string | null) => {
      const targetCourierId = savedCourierId ?? defaultCourierId;

      await queryClient.invalidateQueries({
        queryKey: targetCourierId
          ? ["shipping", "rates", "by-courier", String(targetCourierId)]
          : ["shipping", "rates", "by-courier"],
        exact: false,
      });
    },
    [queryClient, defaultCourierId],
  );

  const {
    methods,
    onSubmit,
    isSubmitting,
    submitError,
    isEditMode,
    isBulkSubmitting,
    bulkStoreError,
  } = useShippingRateForm(
    rate,
    closeModal,
    isOpen,
    defaultCourierId,
    handleSaved,
  );

  const {
    control,
    register,
    setValue,
    formState: { errors },
  } = methods;

  const isBusy = isSubmitting || isBulkSubmitting;

  const { courierOptions, isCouriersLoading } = useShippingRateOptions(
    selectedCountryId ?? undefined,
  );

  const statusOptions = useMemo(
    () => [
      { label: `🟢 ${t("status.active", "Active")}`, value: true },
      { label: `🔴 ${t("status.inactive", "Inactive")}`, value: false },
    ],
    [t],
  );

  const handleCloseModal = () => {
    setIsBulkCities(false);
    setSelectedCountryId(initialCountryId);
    closeModal();
  };

  const handleCountryChange = (nextCountryId: number | null) => {
    setSelectedCountryId(nextCountryId);

    setValue("country_id", nextCountryId ?? undefined, {
      shouldDirty: true,
      shouldValidate: false,
    });

    setValue("city_id", 0, {
      shouldDirty: true,
      shouldValidate: false,
    });

    setValue("city_ids", [], {
      shouldDirty: true,
      shouldValidate: false,
    });
  };

  const handleBulkModeToggle = (enabled: boolean) => {
    setIsBulkCities(enabled);

    if (enabled) {
      setValue("city_id", 0, {
        shouldDirty: true,
        shouldValidate: false,
      });
    } else {
      setValue("city_ids", [], {
        shouldDirty: true,
        shouldValidate: false,
      });
    }
  };

  return (
    <BaseModel
      isOpen={isOpen}
      isLoading={isBusy}
      closeModal={handleCloseModal}
      action={
        <ActionButtons
          closeModal={handleCloseModal}
          isEditMode={isEditMode}
          isSubmitting={isBusy}
          formRef={formRef}
          t={t}
        />
      }
      title={
        isEditMode
          ? t("shipping.editRate", "Edit Shipping Rate")
          : t("shipping.addNewRate", "Add New Shipping Rate")
      }
      description={t(
        "shipping.rateModalDescription",
        "Configure country/city-based shipping fees, delivery times, and weight limits",
      )}
      maxWidth="max-w-2xl"
    >
      <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-5 py-3">
        {(submitError || bulkStoreError) && (
          <div className="rounded-[var(--radius-md)] bg-[var(--color-error)] p-3 text-xs font-medium text-white">
            {submitError || bulkStoreError}
          </div>
        )}

        {/* شركة الشحن والموقع */}
        <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)]/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
              <Truck size={14} />
              <span>{t("shipping.routingSection", "Courier & Destination")}</span>
            </div>

            {!isEditMode && (
              <div className="flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-0.5 text-xs">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleBulkModeToggle(false)}
                  className={`rounded px-2.5 py-1 transition ${
                    !isBulkCities
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--color-text-secondary)]"
                  }`}
                >
                  {t("shipping.singleCity", "Single City")}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleBulkModeToggle(true)}
                  className={`rounded px-2.5 py-1 transition ${
                    isBulkCities
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--color-text-secondary)]"
                  }`}
                >
                  {t("shipping.bulkCities", "Multiple Cities")}
                </button>
              </div>
            )}
          </div>

          <Controller
            name="shipping_courier_id"
            control={control}
            render={({ field }) => (
              <CustomSelect
                label={t("shipping.courier", "Courier")}
                disabled={isSubmitting || isCouriersLoading}
                placeholder={
                  isCouriersLoading
                    ? t("common.loading", "Loading...")
                    : t("shipping.selectCourier", "Select Courier...")
                }
                options={courierOptions}
                value={field.value || ""}
                onChange={(value) => {
                  const raw = Array.isArray(value) ? value[0] : value;
                  const parsed = raw === "" || raw == null ? 0 : Number(raw);
                  field.onChange(Number.isFinite(parsed) ? parsed : 0);
                }}
                error={errors.shipping_courier_id?.message}
              />
            )}
          />

          <ShippingLocationFields
            countryId={selectedCountryId}
            control={control}
            errors={errors}
            isSubmitting={isSubmitting}
            isBulkMode={!isEditMode && isBulkCities}
            onCountryChange={handleCountryChange}
          />
        </section>

        {/* الرسوم ومدة التوصيل */}
        <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            <DollarSign size={14} />
            <span>{t("shipping.pricingSection", "Fees & Delivery Window")}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              type="number"
              step="0.01"
              label={t("shipping.fee", "Shipping Fee")}
              placeholder="0.00"
              error={errors.shipping_fee?.message}
              icon={<DollarSign size={16} />}
              {...register("shipping_fee", { valueAsNumber: true })}
            />

            <Input
              type="number"
              step="0.01"
              label={t("shipping.codFee", "COD Fee")}
              placeholder="0.00"
              error={errors.cod_fee?.message}
              icon={<DollarSign size={16} />}
              {...register("cod_fee", { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              type="number"
              label={t("shipping.deliveryFrom", "Estimated Delivery From (Days)")}
              placeholder="1"
              error={errors.estimated_delivery_from?.message}
              icon={<Clock size={16} />}
              {...register("estimated_delivery_from", { valueAsNumber: true })}
            />

            <Input
              type="number"
              label={t("shipping.deliveryTo", "Estimated Delivery To (Days)")}
              placeholder="3"
              error={errors.estimated_delivery_to?.message}
              icon={<Clock size={16} />}
              {...register("estimated_delivery_to", { valueAsNumber: true })}
            />
          </div>
        </section>

        {/* الأوزان والحدود والحالة */}
        <section className="space-y-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
            <Weight size={14} />
            <span>{t("shipping.weightsSection", "Weights, Thresholds & Status")}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              type="number"
              step="0.01"
              label={t("shipping.baseCost", "Base Cost")}
              placeholder="0.00"
              error={errors.base_cost?.message}
              {...register("base_cost", { valueAsNumber: true })}
            />

            <Input
              type="number"
              step="0.01"
              label={t("shipping.baseWeight", "Base Weight (KG)")}
              placeholder="1.0"
              icon={<Weight size={16} />}
              error={errors.base_weight?.message}
              {...register("base_weight", { valueAsNumber: true })}
            />

            <Input
              type="number"
              step="0.01"
              label={t("shipping.extraPerKg", "Extra Per KG")}
              placeholder="0.00"
              error={errors.extra_per_kg?.message}
              {...register("extra_per_kg", { valueAsNumber: true })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              type="number"
              step="0.01"
              label={t("shipping.maxWeight", "Max Weight (KG)")}
              placeholder="Optional"
              error={errors.max_weight?.message}
              {...register("max_weight", { valueAsNumber: true })}
            />

            <Input
              type="number"
              step="0.01"
              label={t("shipping.freeThreshold", "Free Shipping Threshold")}
              placeholder="Optional"
              error={errors.free_shipping_threshold?.message}
              {...register("free_shipping_threshold", { valueAsNumber: true })}
            />

            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label={t("common.status", "Status")}
                  disabled={isSubmitting}
                  placeholder={t("common.selectStatus", "Select Status...")}
                  options={statusOptions}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.is_active?.message}
                />
              )}
            />
          </div>
        </section>
      </form>
    </BaseModel>
  );
}