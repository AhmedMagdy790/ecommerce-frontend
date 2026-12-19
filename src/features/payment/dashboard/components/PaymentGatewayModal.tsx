// src/features/payment/components/PaymentGatewayModal.tsx

import { useRef, useMemo } from "react";
import { Controller, type Path } from "react-hook-form";
import { Globe, FileText, DollarSign, Smile } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useLanguageStore } from "@/features/language/store/useLanguageStore";
import { Input } from "@/shared/components/ui/Input";
import BaseModel from "@/shared/components/BaseModal";
import { type IModal, type TranslatedText } from "@/shared/types/types";
import CustomSelect from "@/shared/components/CustomSelect";
import { checkLanguageError, getTranslatedError } from "@/shared/utils/helper";
import { LanguageOptions } from "@/shared/components/LanguageOptions";
import { ActionButtons } from "@/shared/components/ActionButtons";
import type { PaymentGateway } from "../../model/types/payment.types";
import { usePaymentGatewayForm } from "../../hooks/usePaymentGatewayForm";
import { paymentGatewaySchema, type PaymentGatewayFormInput } from "../../model/schema/paymentGatewaySchema";
import { usePaymentGatewayOptions } from "../../hooks/usePaymentGatewayOptions";
import { useCountryOptions } from "@/features/country/hooks/useCountryOptions";
import ManualPaymentFields from "./ManualPaymentFields";

interface IPaymentGatewayModal extends IModal {
  gateway?: PaymentGateway<TranslatedText> | null;
}

const gatewayTypeMap = {
  cod: "offline",
  vodafone_cash: "transfer",
  instapay: "transfer",
  bank_transfer: "transfer",
  stripe: "online",
  paymob: "online",
  paypal: "online",
} as const;

export default function PaymentGatewayModal({ isOpen, closeModal, gateway }: IPaymentGatewayModal) {
  const { t } = useTranslation("payment");
  const { t: tc } = useTranslation("common");
  const { currentLangCode, getCurrentLangName } = useLanguageStore();
  const currentLangName = getCurrentLangName();

  const formRef = useRef<HTMLFormElement>(null);

  const {
    methods,
    onSubmit,
    isSubmitting,
    submitError,
    isEditMode
  } = usePaymentGatewayForm(gateway, closeModal, isOpen);

  const { gatewayOptions, isGatewaysLoading } = usePaymentGatewayOptions();
  const { countryOptions, isCountriesLoading } = useCountryOptions();

  const {
    register,
    control,
    watch,
    formState: { errors },
  } = methods;

  console.log("[PAYMENT] FORM DATA:", methods.getValues());
  console.log("[PAYMENT] FORM ERRORS:", errors);

  const result = paymentGatewaySchema.safeParse(methods.getValues());

  console.log("[PAYMENT] SCHEMA RESULT:", result.success);


  console.error(
    "[PAYMENT] SCHEMA ISSUES:",
    JSON.stringify(result?.error?.issues, null, 2)
  );

  console.log(
    "[PAYMENT] CURRENT VALUES:",
    JSON.stringify(methods.getValues(), null, 2)
  );

  const selectedType = watch("type");
  const selectedSlug = watch("slug");

  const isOnline = selectedType === "online";

  const isVodafoneCash = selectedSlug === "vodafone_cash";
  const isInstaPay = selectedSlug === "instapay";

  const hideCredentials = !isOnline;

  const registerTranslatedField = (
    field: "name" | "description",
    lang: string
  ) => {
    return register(
      `${field}.${lang}` as Path<PaymentGatewayFormInput>
    );
  };

  const statusOptions = useMemo(() => [
    { label: `🟢 ${t("status.active", "Active")}`, value: true },
    { label: `🔴 ${t("status.inactive", "Inactive")}`, value: false },
  ], [t]);

  const testModeOptions = useMemo(() => [
    { label: `🧪 ${t("test", "Test Mode")}`, value: true },
    { label: `🚀 ${t("live", "Live Mode")}`, value: false },
  ], [t]);

  const typeOptions = useMemo(() => [
    { label: `🌐 ${t("typeOnline", "Online")}`, value: "online" },
    { label: `💵 ${t("typeOffline", "Offline")}`, value: "offline" },
    { label: `🏦 ${t("typeTransfer", "Bank / Wallet Transfer")}`, value: "transfer" },
  ], [t]);

  const productTypeOptions = useMemo(() => [
    { label: t("allowsDigital", "Digital Products Only"), value: "digital" },
    { label: t("allowsPhysical", "Physical Products Only"), value: "physical" },
    { label: t("allowsBoth", "Both Digital & Physical"), value: "both" },
  ], [t]);

  void productTypeOptions;

  const hasLanguageError = (lang: string) => {
    return checkLanguageError(methods.formState.errors, lang, ["name", "description"]);
  };

  return (
    <BaseModel
      isOpen={isOpen}
      isLoading={isSubmitting}
      closeModal={closeModal}
      action={
        <ActionButtons
          closeModal={closeModal}
          isEditMode={isEditMode}
          isSubmitting={isSubmitting}
          formRef={formRef}
          t={t}
        />
      }
      title={
        isEditMode
          ? t("editGateway", "Edit Payment Gateway")
          : t("addNewGateway", "Add New Payment Gateway")
      }
      description={t("modalDescription", "Configure payment gateway credentials, limits, and country rules")}
      maxWidth="max-w-3xl"
    >
      <form ref={formRef} onSubmit={onSubmit} className="flex flex-col">
        {submitError && (
          <div className="p-3 mb-4 text-xs font-medium text-white bg-[var(--color-error)] rounded-[var(--radius-md)]">
            {submitError}
          </div>
        )}

        <div className="space-y-5 py-3">
          {/* قسم تبديل اللغات للترجمات */}
          <LanguageOptions
            t={t}
            title={t("modal.basic.section_title", "بيانات البوابة الأساسية")}
            hasLanguageError={hasLanguageError}
          />

          {/* اسم البوابة (مترجم) */}
          <Input
            key={`name-${currentLangCode}`}
            label={`${t("gatewayName", "Gateway Name")} (${currentLangName})`}
            placeholder={t("namePlaceholder", "e.g. Stripe, PayPal")}
            error={getTranslatedError(errors.name, currentLangCode)}
            icon={<Globe size={16} />}
            {...registerTranslatedField("name", currentLangCode)}
          />

          {/* وصف البوابة (مترجم - اختياري) */}
          <Input
            key={`description-${currentLangCode}`}
            label={`${t("description", "Description")} (${currentLangName})`}
            placeholder={t("descriptionPlaceholder", "Gateway description...")}
            error={getTranslatedError(errors.description, currentLangCode)}
            icon={<FileText size={16} />}
            {...registerTranslatedField("description", currentLangCode)}
          />

          <Controller
            name="country_ids"
            control={control}
            render={({ field }) => (
              <CustomSelect
                label={t("countries", "Supported Countries")}
                disabled={isSubmitting || isCountriesLoading}
                placeholder={
                  isCountriesLoading
                    ? tc("loading", "Loading...")
                    : t("selectCountries", "Select Countries...")
                }
                isMulti
                options={countryOptions}
                value={field.value ?? []}
                onChange={field.onChange}
                error={errors.country_ids?.message ? String(errors.country_ids.message) : undefined}
              />
            )}
          />

          <Controller
            name="supported_currencies"
            control={control}
            render={({ field }) => (
              <CustomSelect
                label={t("supportedCurrencies", "Supported Currencies")}
                disabled={isSubmitting}
                placeholder={t("selectCurrencies", "Select currencies (e.g. USD, EGP)...")}
                isMulti
                options={[
                  { label: "🇺🇸 USD - US Dollar", value: "USD" },
                  { label: "🇪🇺 EUR - Euro", value: "EUR" },
                  { label: "🇬🇧 GBP - British Pound", value: "GBP" },
                  { label: "🇪🇬 EGP - Egyptian Pound", value: "EGP" },
                  { label: "🇸🇦 SAR - Saudi Riyal", value: "SAR" },
                  { label: "🇦🇪 AED - UAE Dirham", value: "AED" },
                ]}
                value={field.value ?? []}
                onChange={field.onChange}
                error={errors.supported_currencies?.message ? String(errors.supported_currencies.message) : undefined}
              />
            )}
          />

          {/* الـ Slug والنوع */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="slug"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label={t("gateway", "Payment Gateway")}
                  disabled={isSubmitting || isEditMode || isGatewaysLoading}
                  placeholder={isGatewaysLoading ? tc("loading", "Loading...") : t("selectGateway", "Select Payment Gateway...")}
                  options={gatewayOptions}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);

                    const type = gatewayTypeMap[
                      value as keyof typeof gatewayTypeMap
                    ];

                    if (type) {
                      methods.setValue("type", type, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }
                  }}
                  error={errors.slug?.message}
                />
              )}
            />

            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label={t("type", "Gateway Type")}
                  placeholder={t("selectType", "Select Type...")}
                  options={typeOptions}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.type?.message}
                />
              )}
            />
          </div>

          {/* الحدود المالية (Min / Max Amount) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              step="0.01"
              label={t("minAmount", "Minimum Amount")}
              placeholder="0.00"
              error={errors.min_amount?.message}
              icon={<DollarSign size={16} />}
              {...register("min_amount", { valueAsNumber: true })}
            />

            <Input
              type="number"
              step="0.01"
              label={t("maxAmount", "Maximum Amount")}
              placeholder="No limit"
              error={errors.max_amount?.message}
              icon={<DollarSign size={16} />}
              {...register("max_amount", { valueAsNumber: true })}
            />
          </div>

          {/* الرسوم الإضافية والأيقونة */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="number"
              step="0.01"
              label={t("extraFees", "Extra Fees")}
              placeholder="0.00"
              error={errors.extra_fees?.message}
              icon={<DollarSign size={16} />}
              {...register("extra_fees", { valueAsNumber: true })}
            />

            <Input
              label={t("iconName", "Icon Name")}
              placeholder="e.g. credit-card, stripe-icon"
              error={errors.icon_name?.message}
              icon={<Smile size={16} />}
              {...register("icon_name")}
            />
          </div>

          {/* رفع الشعار */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              {t("logo", "Gateway Logo")}
            </label>
            <input
              type="file"
              accept="image/*"
              className="text-xs file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[var(--color-primary)]/10 file:text-[var(--color-primary)] hover:file:bg-[var(--color-primary)]/20 cursor-pointer"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  methods.setValue("logo", file, { shouldValidate: true });
                }
              }}
            />
            {errors.logo?.message && (
              <span className="text-xs text-[var(--color-error)]">
                {String(errors.logo.message)}
              </span>
            )}
          </div>

          {isVodafoneCash && (
            <ManualPaymentFields
              type="vodafone_cash"
              register={register}
              errors={errors}
            />
          )}

          {isInstaPay && (
            <ManualPaymentFields
              type="instapay"
              register={register}
              errors={errors}
            />
          )}

          {/* إعدادات الاعتماد API Keys */}
          {!hideCredentials && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-[var(--color-background-secondary)] rounded-[var(--radius-md)] border border-[var(--color-border)]">
              <div className="md:col-span-2 text-xs font-semibold text-[var(--color-text-primary)]">
                {t("credentialsTitle", "إعدادات الاعتماد والربط (API Keys)")}
              </div>

              <Input
                label={t("publicKey", "Public Key / API Key")}
                placeholder="e.g. pk_test_..."
                error={errors.credentials?.public_key?.message ? String(errors.credentials.public_key.message) : undefined}
                {...register("credentials.public_key")}
              />

              <Input
                label={t("secretKey", "Secret Key")}
                placeholder="e.g. sk_test_..."
                error={errors.credentials?.secret_key?.message ? String(errors.credentials.secret_key.message) : undefined}
                {...register("credentials.secret_key")}
              />
            </div>
          )}

          {/* الحالة العامة ووضع الاختبار */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label={tc("status.label", "Status")}
                  disabled={isSubmitting}
                  placeholder={tc("selectStatus", "Select Status...")}
                  options={statusOptions}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.is_active?.message}
                />
              )}
            />

            <Controller
              name="is_test_mode"
              control={control}
              render={({ field }) => (
                <CustomSelect
                  label={t("mode", "Mode")}
                  disabled={isSubmitting}
                  placeholder={t("selectMode", "Select Mode...")}
                  options={testModeOptions}
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.is_test_mode?.message}
                />
              )}
            />
          </div>
        </div>
      </form>
    </BaseModel>
  );
}