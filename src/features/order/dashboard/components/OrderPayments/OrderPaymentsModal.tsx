import { useMemo, useState, useEffect, type FC } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useRetryOrderPayment } from "@/pages/Profile/hooks/useRetryOrderPayment";

import PaymentAttemptsList from "./PaymentAttemptsList";
import PaymentGatewaySelector from "./PaymentGatewaySelector";
import type { OrderPaymentAttempt } from "@/features/order/model/types/order.resource";

interface OrderPaymentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: number | string;
  attempts?: OrderPaymentAttempt[];
}

const UNRESOLVED_ATTEMPT_STATUSES = new Set([
  "pending",
  "processing",
  "requires_action",
]);

export const OrderPaymentsModal: FC<OrderPaymentsModalProps> = ({
  isOpen,
  onClose,
  orderId,
  attempts = [],
}) => {
  const { t, i18n } = useTranslation("profile");

  const [selection, setSelection] = useState<{
    orderId: string | number;
    gatewayId: number;
  } | null>(null);

  const {
    gateways,
    gatewaysLoading,
    gatewaysError,
    retryPayment,
    retryLoading,
    retryError,
  } = useRetryOrderPayment(orderId, isOpen);

  const latestAttempt = useMemo(() => {
    return [...attempts].sort((a, b) => Number(b.id) - Number(a.id))[0];
  }, [attempts]);

  const latestAttemptStatus = latestAttempt?.status?.toLowerCase() ?? "";
  const hasUnresolvedAttempt = UNRESOLVED_ATTEMPT_STATUSES.has(
    latestAttemptStatus,
  );

  const previousGatewayId = latestAttempt?.payment_gateway_id ?? null;

  const canContinueExistingPayment =
    hasUnresolvedAttempt &&
    latestAttempt?.can_resume === true &&
    previousGatewayId != null;

  const defaultGatewayId = useMemo(() => {
    if (
      previousGatewayId != null &&
      gateways.some((gateway) => gateway.id === previousGatewayId)
    ) {
      return previousGatewayId;
    }

    return gateways[0]?.id ?? null;
  }, [gateways, previousGatewayId]);

  const selectedGatewayId = useMemo(() => {
    if (hasUnresolvedAttempt) {
      return previousGatewayId;
    }

    if (
      selection?.orderId === orderId &&
      gateways.some((gateway) => gateway.id === selection.gatewayId)
    ) {
      return selection.gatewayId;
    }

    return defaultGatewayId;
  }, [
    defaultGatewayId,
    gateways,
    hasUnresolvedAttempt,
    orderId,
    previousGatewayId,
    selection,
  ]);

  const retryGatewayId = canContinueExistingPayment
    ? previousGatewayId
    : selectedGatewayId;

  const canRetry =
    (canContinueExistingPayment && retryGatewayId != null) ||
    (!hasUnresolvedAttempt &&
      !gatewaysLoading &&
      !gatewaysError &&
      gateways.length > 0 &&
      selectedGatewayId != null &&
      gateways.some((gateway) => gateway.id === selectedGatewayId));

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !retryLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose, retryLoading]);

  if (!isOpen) return null;

  const handleRetry = () => {
    if (retryLoading || !canRetry || retryGatewayId == null) {
      return;
    }

    retryPayment({
      paymentGatewayId: retryGatewayId,
    });
  };

  const modal = (
    <div
      dir={i18n.dir()}
      className="
        fixed inset-0 z-[var(--z-modal-backdrop)]
        flex items-center justify-center p-3
        bg-[var(--overlay)] backdrop-blur-md
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !retryLoading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-payments-title"
        className="
          relative w-full max-w-lg max-h-[90vh]
          flex flex-col overflow-hidden
          rounded-[var(--radius-xl)]
          bg-[var(--card-bg)]
          border border-[var(--border)]
          shadow-[var(--shadow-xl)]
        "
      >
        {/* Header */}
        <header className="
          flex items-start justify-between gap-4
          p-5 border-b border-[var(--border)]
          shrink-0
        ">
          <div>
            <h3
              id="order-payments-title"
              className="text-lg font-bold text-[var(--text-primary)]"
            >
              {t("paymentAttempts.title")}
            </h3>

            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {t("paymentAttempts.description", { orderId })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={retryLoading}
            aria-label={t("paymentAttempts.close")}
            className="
              shrink-0 p-2 rounded-full
              text-[var(--text-muted)]
              hover:bg-[var(--surface-secondary)]
              hover:text-[var(--text-primary)]
              transition-colors
              disabled:opacity-50
            "
          >
            <X size={20} />
          </button>
        </header>

        {/* Content */}
        <div
          className={`
            flex-1 min-h-0 overflow-y-auto p-5 space-y-5
            ${retryLoading ? "pointer-events-none opacity-60" : ""}
          `}
        >
          <PaymentAttemptsList attempts={attempts} />

          <PaymentGatewaySelector
            gateways={gateways}
            selectedGatewayId={selectedGatewayId}
            onSelect={(gatewayId) => setSelection({ orderId, gatewayId })}
            loading={gatewaysLoading}
            error={!!gatewaysError}
            retryError={retryError}
            hasUnresolvedAttempt={hasUnresolvedAttempt}
            canContinueExistingPayment={canContinueExistingPayment}
            disabled={retryLoading || hasUnresolvedAttempt}
          />
        </div>

        {/* Footer */}
        <footer className="
          flex justify-end gap-3 p-5
          border-t border-[var(--border)]
          shrink-0
        ">
          <button
            type="button"
            onClick={onClose}
            disabled={retryLoading}
            className="
              px-4 py-2.5 rounded-xl
              border border-[var(--border)]
              bg-[var(--surface)]
              text-[var(--text-secondary)]
              text-xs font-semibold
              hover:bg-[var(--surface-secondary)]
              transition-colors
              disabled:opacity-50
            "
          >
            {t("paymentAttempts.close")}
          </button>

          <button
            type="button"
            onClick={handleRetry}
            disabled={retryLoading || !canRetry}
            className="
              px-5 py-2.5 rounded-xl
              bg-[var(--brand-primary)]
              hover:bg-[var(--brand-primary-hover)]
              text-[var(--text-inverse)]
              text-xs font-bold
              shadow-[var(--shadow-sm)]
              transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed
            "
          >
            {retryLoading
              ? t("paymentAttempts.retrying")
              : t(
                  canContinueExistingPayment
                    ? "paymentAttempts.continuePayment"
                    : "paymentAttempts.retryPayment",
                )}
          </button>
        </footer>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};