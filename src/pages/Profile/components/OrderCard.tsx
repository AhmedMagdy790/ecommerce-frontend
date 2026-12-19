import {
  CalendarDays,
  ChevronRight,
  CreditCard,
  MapPin,
  ReceiptText,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import type { Order } from "@/features/order/model/types/order.types";
import { useRegion } from "@/shared/context/RegionContext"; // عدّل المسار حسب مكان RegionContext
import { formatAmount, formatDate } from "@/lib/format";

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-800",
  cancelled: "border-rose-200 bg-rose-50 text-rose-800",
  processing: "border-blue-200 bg-blue-50 text-blue-800",
  shipped: "border-indigo-200 bg-indigo-50 text-indigo-800",
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  paid: "border-emerald-200 bg-emerald-50 text-emerald-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  succeeded: "border-emerald-200 bg-emerald-50 text-emerald-800",
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  failed: "border-rose-200 bg-rose-50 text-rose-800",
  cancelled: "border-rose-200 bg-rose-50 text-rose-800",
  refunded: "border-blue-200 bg-blue-50 text-blue-800",
};

const FALLBACK_STATUS_STYLE =
  "border-border bg-surface-secondary text-text-secondary";

const SUCCESSFUL_PAYMENT_STATUSES = new Set([
  "paid",
  "success",
  "succeeded",
]);

const TERMINAL_ORDER_STATUSES = new Set(["cancelled", "completed"]);

function StatusBadge({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  return (
    <span
      className={[
        "inline-flex max-w-full items-center rounded-full border",
        "px-2.5 py-1 text-[11px] font-semibold leading-4",
        className,
      ].join(" ")}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}

function OrderDetail({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      {icon && <span className="mt-0.5 shrink-0 text-text-muted">{icon}</span>}
      <div className="min-w-0">
        <p className="text-xs text-text-secondary">{label}</p>
        <div className="mt-1 break-words text-sm font-semibold text-text-primary">
          {value}
        </div>
      </div>
    </div>
  );
}

interface OrderCardProps {
  order: Order<string>;
  onManagePayment: (order: Order<string>) => void;
}

export function OrderCard({ order, onManagePayment }: OrderCardProps) {
  const { t, i18n } = useTranslation("profile");
  const { currency: regionCurrency } = useRegion();

  const currentLang = i18n.resolvedLanguage ?? i18n.language;

  const orderStatus = order.status || "unknown";
  const paymentStatus = order.payment?.status || "unknown";
  const latestAttempt = order.payment?.attempts?.[0];
  const paymentMethodLabel =
    latestAttempt?.gateway || order.payment?.method || "—";

  const canManagePayment =
    !SUCCESSFUL_PAYMENT_STATUSES.has(paymentStatus) &&
    !TERMINAL_ORDER_STATUSES.has(orderStatus);

  const orderStatusClass =
    ORDER_STATUS_STYLES[orderStatus] ?? FALLBACK_STATUS_STYLE;
  const paymentStatusClass =
    PAYMENT_STATUS_STYLES[paymentStatus] ?? FALLBACK_STATUS_STYLE;

  const totalAmount = Number(order.amounts?.total_amount ?? 0);
  const currency = order.amounts?.currency || regionCurrency || "EGP";

  return (
    <article
      className={[
        "overflow-hidden rounded-panel border border-border",
        "bg-surface transition-colors duration-200",
        "hover:border-primary/30",
      ].join(" ")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ReceiptText size={21} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-text-secondary">
              {t("sections.orders.orderNumber")}
            </p>
            <p className="mt-1 break-all text-sm font-bold text-text-primary">
              {order.order_number}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          <CalendarDays size={15} className="shrink-0" />
          <time dateTime={order.created_at ?? undefined}>
            {formatDate(order.created_at, currentLang)}
          </time>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-5 px-4 py-5 sm:grid-cols-2 sm:gap-x-6 sm:px-5 md:grid-cols-4">
        <OrderDetail
          icon={<MapPin size={16} />}
          label={t("sections.orders.location")}
          value={order.city?.name || "—"}
        />

        <OrderDetail
          icon={<ShoppingBag size={16} />}
          label={t("sections.orders.itemsCount")}
          value={order.items_count}
        />

        <OrderDetail
          icon={<CreditCard size={16} />}
          label={t("sections.orders.paymentMethod")}
          value={paymentMethodLabel}
        />

        <div className="min-w-0">
          <p className="mb-1.5 text-xs text-text-secondary">
            {t("sections.orders.paymentStatus")}
          </p>
          <StatusBadge
            label={t(`paymentStatus.${paymentStatus}`, {
              defaultValue: paymentStatus,
            })}
            className={paymentStatusClass}
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-border/70 bg-surface-secondary/30 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="text-xs text-text-secondary">
              {t("sections.orders.orderStatus")}
            </span>
            <StatusBadge
              label={t(`orderStatus.${orderStatus}`, {
                defaultValue: orderStatus,
              })}
              className={orderStatusClass}
            />
          </div>

          <div className="min-w-0 text-end">
            <p className="text-xs text-text-secondary">
              {t("sections.orders.total")}
            </p>
            <p className="mt-1 text-base font-extrabold text-text-primary">
              {formatAmount(totalAmount, currentLang)}{" "}
              <span className="text-xs font-medium text-text-secondary">
                {currency}
              </span>
            </p>
          </div>
        </div>

        {canManagePayment && (
          <button
            type="button"
            onClick={() => onManagePayment(order)}
            className={[
              "flex min-h-11 w-full items-center justify-center gap-2",
              "rounded-control bg-primary px-4 py-3",
              "text-sm font-semibold text-text-inverse",
              "transition-colors hover:bg-primary-hover",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
              "sm:w-auto sm:min-w-40",
            ].join(" ")}
          >
            <RefreshCw size={16} />
            {t("sections.orders.managePayment", "إدارة الدفع")}
            <ChevronRight size={16} className="rtl:rotate-180" />
          </button>
        )}
      </div>
    </article>
  );
}