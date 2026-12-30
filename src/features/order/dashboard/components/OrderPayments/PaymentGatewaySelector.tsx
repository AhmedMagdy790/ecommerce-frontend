import { useTranslation } from "react-i18next";
import PaymentGatewayOption from "./PaymentGatewayOption";
import type { PaymentGatewaySelectorProps } from "./types";

interface Props extends PaymentGatewaySelectorProps {
  loading: boolean;
  error: boolean;
  retryError?: unknown;
  hasUnresolvedAttempt: boolean;
  canContinueExistingPayment: boolean;
}

export default function PaymentGatewaySelector({
  gateways,
  selectedGatewayId,
  onSelect,
  disabled = false,
  loading,
  error,
  retryError,
  hasUnresolvedAttempt,
  canContinueExistingPayment,
}: Props) {
  const { t } = useTranslation("profile");

  return (
    <section className="
      space-y-3 border-t border-[var(--border)] pt-4
    ">
      <h4 className="text-sm font-bold text-[var(--text-primary)]">
        {t("paymentAttempts.selectGateway")}
      </h4>

      {retryError != null && (
        <p role="alert" className="text-xs text-[var(--error)]">
          {t("paymentAttempts.retryError")}
        </p>
      )}

      {hasUnresolvedAttempt && (
        <p
          role="status"
          aria-live="polite"
          className="
            text-xs p-3 rounded-lg
            bg-[var(--warning-bg)]
            text-[var(--warning)]
            border border-[var(--warning)]
          "
        >
          {t(
            canContinueExistingPayment
              ? "paymentAttempts.resumeExistingPayment"
              : "paymentAttempts.unresolvedPayment",
          )}
        </p>
      )}

      {loading ? (
        <p className="text-xs text-[var(--text-muted)]">
          {t("paymentAttempts.loadingGateways")}
        </p>
      ) : error ? (
        <p className="text-xs text-[var(--error)]">
          {t("paymentAttempts.gatewayLoadError")}
        </p>
      ) : gateways.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">
          {t("paymentAttempts.noAvailableGateways")}
        </p>
      ) : (
        <div className="space-y-2">
          {gateways.map((gateway) => (
            <PaymentGatewayOption
              key={gateway.id}
              gateway={gateway}
              selected={selectedGatewayId === gateway.id}
              onSelect={onSelect}
              disabled={disabled}
            />
          ))}
        </div>
      )}
    </section>
  );
}