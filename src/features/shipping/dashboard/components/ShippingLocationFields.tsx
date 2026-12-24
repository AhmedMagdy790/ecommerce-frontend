// src/features/shipping/components/ShippingLocationFields.tsx

import {
  Controller,
  type Control,
  type FieldError,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { DollarSign } from "lucide-react";
import { useTranslation } from "react-i18next";

import CustomSelect from "@/shared/components/CustomSelect";
import { Input } from "@/shared/components/ui/Input";
import type {
  ShippingRateFormData,
  ShippingRateFormInput,
} from "../../model/schema/shippingRateSchema";
import { useShippingRateOptions } from "../../hooks/useShippingRateOptions";
import { BulkCitySelector } from "./BulkCitySelector";

interface ShippingLocationFieldsProps {
  countryId: number | null;
  control: Control<ShippingRateFormInput, unknown, ShippingRateFormData>;
  register?: UseFormRegister<ShippingRateFormInput>;
  errors: FieldErrors<ShippingRateFormInput>;
  isSubmitting: boolean;
  isBulkMode?: boolean;
  onCountryChange: (countryId: number | null) => void;
}

export default function ShippingLocationFields({
  countryId,
  control,
  register,
  errors,
  isSubmitting,
  isBulkMode = false,
  onCountryChange,
}: ShippingLocationFieldsProps) {
  const { t } = useTranslation();

  console.log("isBulkMode", isBulkMode)

  const {
    countryOptions,
    cityOptions,
    isCountriesLoading,
    isCitiesLoading,
  } = useShippingRateOptions(countryId ?? undefined);

  const rawCityIdsError = (
    errors as FieldErrors<
      ShippingRateFormInput & {
        city_ids?: FieldError | Array<FieldError | undefined>;
      }
    >
  ).city_ids;

  const bulkCitiesErrorMessage = Array.isArray(rawCityIdsError)
    ? rawCityIdsError.find((err) => err?.message)?.message
    : rawCityIdsError?.message;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CustomSelect
          label={t("country.select", "Country")}
          disabled={isSubmitting || isCountriesLoading}
          placeholder={
            isCountriesLoading
              ? t("common.loading", "Loading...")
              : t("country.selectPlaceholder", "Select Country...")
          }
          options={countryOptions}
          value={countryId ?? ""}
          onChange={(value) => {
            const nextCountryId =
              value === null || value === "" ? null : Number(value);

            onCountryChange(
              nextCountryId !== null &&
                Number.isInteger(nextCountryId) &&
                nextCountryId > 0
                ? nextCountryId
                : null,
            );
          }}
        />

        {!isBulkMode && (
          <Controller
            name="city_id"
            control={control}
            render={({ field }) => (
              <CustomSelect
                label={t("city.select", "City")}
                disabled={isSubmitting || !countryId || isCitiesLoading}
                placeholder={
                  isCitiesLoading
                    ? t("common.loading", "Loading...")
                    : t("city.selectPlaceholder", "Select City...")
                }
                options={cityOptions}
                value={
                  typeof field.value === "number" ? field.value : ""
                }
                onChange={(value) => {
                  const raw = Array.isArray(value) ? value[0] : value;
                  const parsed = raw === "" || raw == null ? 0 : Number(raw);

                  field.onChange(
                    Number.isInteger(parsed) && parsed > 0 ? parsed : 0,
                  );
                }}
              />
            )}
          />
        )}
      </div>

      {isBulkMode && (
        <div className="space-y-1.5">
          <label className="block text-sm font-medium">
            {t("shipping.cities", "Cities")}
          </label>

          <Controller
            name={"city_ids" as never}
            control={control}
            render={({ field }) => (
              <BulkCitySelector
                options={cityOptions}
                selectedIds={Array.isArray(field.value) ? field.value : []}
                onChange={(ids) => field.onChange(ids)}
                disabled={isSubmitting || !countryId}
                isLoading={isCitiesLoading}
                searchPlaceholder={t(
                  "shipping.searchCities",
                  "Search cities...",
                )}
              />
            )}
          />

          {bulkCitiesErrorMessage && (
            <p className="text-xs text-[var(--color-error)]">
              {t(bulkCitiesErrorMessage, {
                defaultValue: bulkCitiesErrorMessage,
              })}
            </p>
          )}
        </div>
      )}

      {register && (
        <Input
          type="number"
          step="0.01"
          label={t("shipping.fee", "Shipping Fee")}
          placeholder="0.00"
          error={errors.shipping_fee?.message}
          icon={<DollarSign size={16} />}
          {...register("shipping_fee", { valueAsNumber: true })}
        />
      )}
    </div>
  );
}