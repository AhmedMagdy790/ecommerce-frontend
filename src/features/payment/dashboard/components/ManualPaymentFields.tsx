import { useTranslation } from "react-i18next";
import type {
  UseFormRegister,
  FieldErrors,
} from "react-hook-form";

import { Input } from "@/shared/components/ui/Input";
import type { PaymentGatewayFormInput } from "../../model/schema/paymentGatewaySchema";
import { useLanguageStore } from "@/features/language/store/useLanguageStore";
import { Textarea } from "@/shared/components/Textarea";
import { getTranslatedError } from "@/shared/utils/helper";

type ManualPaymentFieldsProps = {
  type: "vodafone_cash" | "instapay";
  register: UseFormRegister<PaymentGatewayFormInput>;
  errors: FieldErrors<PaymentGatewayFormInput>;
};

export default function ManualPaymentFields({
  type,
  register,
  errors,
}: ManualPaymentFieldsProps) {
  const { t } = useTranslation();

  const isVodafoneCash = type === "vodafone_cash";

  const paymentError = isVodafoneCash
    ? errors.credentials?.wallet_number?.message
    : errors.credentials?.ipa?.message;

  const accountNameError = errors.credentials?.account_name?.message;
  const whatsappError = errors.credentials?.whatsapp_number?.message;

  const { currentLangCode, getCurrentLangName } = useLanguageStore();
  const currentLangName = getCurrentLangName();

  return (
    <div className="grid grid-cols-1 gap-4">
      <Input
        label={
          isVodafoneCash
            ? t("payment.wallet_number")
            : t("payment.ipa")
        }
        {...register(
          isVodafoneCash
            ? "credentials.wallet_number"
            : "credentials.ipa"
        )}
        error={
          typeof paymentError === "string"
            ? paymentError
            : undefined
        }
      />

      <Input
        label={t("payment.account_name")}
        {...register("credentials.account_name")}
        error={
          typeof accountNameError === "string"
            ? accountNameError
            : undefined
        }
      />

      {isVodafoneCash && (
        <>
          <Input
            label={t("payment.whatsapp_number")}
            placeholder="201012345678"
            {...register("credentials.whatsapp_number")}
            error={
              typeof whatsappError === "string"
                ? whatsappError
                : undefined
            }
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--color-text-secondary)]">
              {t("payment.instructions")} ({currentLangName})
            </label>

            <Textarea
              key={`instructions-${currentLangCode}`}
              rows={3}
              className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-primary)]"
              placeholder={t("payment.instructions_placeholder")}
              error={getTranslatedError(
                errors.credentials?.instructions,
                currentLangCode
              )}
              {...register(`credentials.instructions.${currentLangCode}`)}
            />
          </div>
        </>
      )}
    </div>
  );
}