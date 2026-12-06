import { useTranslation } from "react-i18next";
import type { PaymentAttempt } from "./types";

interface Props {
  attempt: PaymentAttempt;
}

const getStatusStyle = (status: string) => {
  const styles: Record<string, string> = {
    pending:
      "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]",
    processing:
      "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]",
    requires_action:
      "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]",
    succeeded:
      "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]",
    success:
      "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]",
    failed:
      "bg-[var(--error-bg)] text-[var(--error)] border-[var(--error)]",
    cancelled:
      "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border)]",
  };

  return (
    styles[status.toLowerCase()] ??
    "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border)]"
  );
};

export default function PaymentAttemptCard({ attempt }: Props) {
  const { t, i18n } = useTranslation("profile");

  const status = attempt.status.toLowerCase();

  const statusLabels: Record<string, string> = {
    pending: t("paymentAttempts.status.pending"),
    processing: t("paymentAttempts.status.processing"),
    requires_action: t("paymentAttempts.status.requires_action"),
    succeeded: t("paymentAttempts.status.succeeded"),
    success: t("paymentAttempts.status.success"),
    failed: t("paymentAttempts.status.failed"),
    cancelled: t("paymentAttempts.status.cancelled"),
  };
  const statusLabel = statusLabels[status] ?? attempt.status;

  return (
    <article
      className="
        p-4 rounded-xl
        bg-[var(--surface-secondary)]
        border border-[var(--border)]
        space-y-3
      "
    >
      <div className="flex justify-between items-center gap-3">
        <span className="
          font-bold text-[var(--text-primary)]
          uppercase text-sm
        ">
          {attempt.gateway}
        </span>

        <span
          className={`
            px-2.5 py-1 rounded-full border
            text-[10px] font-bold uppercase
            ${getStatusStyle(status)}
          `}
        >
          {statusLabel}
        </span>
      </div>

      <div className="
        flex flex-wrap justify-between gap-2
        text-xs text-[var(--text-secondary)]
      ">
        <span>
          {t("paymentAttempts.amount")}{" "}
          <strong className="text-[var(--text-primary)]">
            {attempt.amount} {attempt.currency}
          </strong>
        </span>

        <time dateTime={attempt.created_at}>
          {new Date(attempt.created_at).toLocaleString(
            i18n.resolvedLanguage
          )}
        </time>
      </div>

      {attempt.failure_reason && (
        <div className="
          text-xs p-3 rounded-lg
          bg-[var(--error-bg)]
          text-[var(--error)]
          border border-[var(--error)]
        ">
          <span className="font-semibold">
            {t("paymentAttempts.failureReason")}
          </span>{" "}
          {attempt.failure_reason}
        </div>
      )}
    </article>
  );
}