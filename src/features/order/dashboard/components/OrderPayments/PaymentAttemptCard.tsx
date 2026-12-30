import { useTranslation } from "react-i18next";
import { MessageCircle } from "lucide-react";
import type { OrderPaymentAttempt } from "@/features/order/model/types/order.resource";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { getWhatsAppUrl } from "@/shared/utils/helper-whats";
import { useLang } from "@/shared/context/LanguageContext";

interface Props {
  attempt: OrderPaymentAttempt;
  isLatest?: boolean;
  orderId?: number | string;
  whatsappNumber?: string | null;
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]",
  processing: "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]",
  requires_action: "bg-[var(--warning-bg)] text-[var(--warning)] border-[var(--warning)]",
  succeeded: "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]",
  success: "bg-[var(--success-bg)] text-[var(--success)] border-[var(--success)]",
  failed: "bg-[var(--error-bg)] text-[var(--error)] border-[var(--error)]",
  cancelled: "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border)]",
};

const FALLBACK_STATUS_STYLE =
  "bg-[var(--surface-secondary)] text-[var(--text-secondary)] border-[var(--border)]";

function toNumericAmount(amount: OrderPaymentAttempt["amount"]): number {
  if (typeof amount === "number") {
    return Number.isFinite(amount) ? amount : 0;
  }
  const parsed = Number(amount);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function PaymentAttemptCard({
  attempt,
  isLatest = false,
  orderId,
  whatsappNumber,
}: Props) {
  const { t } = useTranslation("profile");
  const { lang } = useLang();

  const status = (attempt.status || "unknown").toLowerCase();
  const gatewayLabel = attempt.gateway || attempt.gateway_slug || "—";
  const numericAmount = toNumericAmount(attempt.amount);

  const isUnresumablePending =
    status === "pending" && !attempt.can_resume && !attempt.provider_payment_id;

  const whatsappMessage = [
    orderId ? `Order #${orderId}` : null,
    `Attempt #${attempt.id}`,
    gatewayLabel,
    formatCurrency(numericAmount, attempt.currency, lang),
  ]
    .filter(Boolean)
    .join(" | ");

  const whatsappUrl =
    attempt.gateway_slug === "vodafone_cash" && isUnresumablePending
      ? getWhatsAppUrl(whatsappNumber, whatsappMessage)
      : null;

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
        <div className="flex items-center gap-2">
          <span className="font-bold text-[var(--text-primary)] uppercase text-sm">
            {gatewayLabel}
          </span>

          {isLatest && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)]">
              {t("paymentAttempts.latest", "الأحدث")}
            </span>
          )}
        </div>

        <span
          className={`
            px-2.5 py-1 rounded-full border
            text-[10px] font-bold uppercase
            ${STATUS_STYLES[status] ?? FALLBACK_STATUS_STYLE}
          `}
        >
          {statusLabel}
        </span>
      </div>

      <div className="flex flex-wrap justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>
          {t("paymentAttempts.amount")}{" "}
          <strong className="text-[var(--text-primary)]">
            {formatCurrency(numericAmount, attempt.currency, lang)}
          </strong>
        </span>

        <time dateTime={attempt.created_at ?? undefined}>
          {formatDateTime(attempt.created_at, lang)}
        </time>
      </div>

      {attempt.failure_reason && (
        <div
          className="
            text-xs p-3 rounded-lg
            bg-[var(--error-bg)]
            text-[var(--error)]
            border border-[var(--error)]
          "
        >
          <span className="font-semibold">
            {t("paymentAttempts.failureReason")}
          </span>{" "}
          {attempt.failure_reason}
        </div>
      )}

      {!attempt.failure_reason && isUnresumablePending && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[var(--text-muted)]">
            {t(
              "paymentAttempts.pendingNoReference",
              "لم يتم إصدار مرجع دفع من البوابة بعد، ولا يمكن استئناف هذه المحاولة.",
            )}
          </p>

          {attempt.gateway_slug === "vodafone_cash" && whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg
                text-[11px] font-semibold
                border border-emerald-500/30 bg-emerald-500/10
                text-emerald-700 dark:text-emerald-400
                hover:bg-emerald-500/20 transition-colors
              "
            >
              <MessageCircle size={13} />
              <span>{t("paymentAttempts.confirmViaWhatsApp", "تأكيد عبر واتساب")}</span>
            </a>
          )}
        </div>
      )}
    </article>
  );
}