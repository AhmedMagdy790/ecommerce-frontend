import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { CreditCard } from "lucide-react";
import type { MappedOrderViewModel } from "../utils/order.mapper";
import { OrderTransferDetailsCard } from "./OrderTransferDetailsCard";

interface OrderInvoiceSidebarProps {
  order: MappedOrderViewModel;
  formatPrice: (value: number) => string;
}

interface RowProps {
  label: string;
  value: string | ReactNode;
  bold?: boolean;
  className?: string;
}

function Row({ label, value, bold = false, className = "" }: RowProps) {
  return (
    <div className={`flex items-center justify-between text-sm ${className}`}>
      <span
        className={
          bold
            ? "text-base font-bold text-text-primary"
            : "font-medium text-text-secondary"
        }
      >
        {label}
      </span>
      <span
        className={
          bold
            ? "text-lg font-bold text-primary"
            : "font-bold text-text-primary"
        }
      >
        {value}
      </span>
    </div>
  );
}

export function OrderInvoiceSidebar({
  order,
  formatPrice,
}: OrderInvoiceSidebarProps) {
  const { t } = useTranslation("order");
  const isFreeShipping = order.isShippingFree || order.shippingCost === 0;
  const isPaid = order.paymentStatus === "paid";

  return (
    <aside className="sticky top-24 h-fit space-y-6">
      <div className="rounded-panel border border-border bg-surface p-6 shadow-xs">
        <h2 className="mb-6 border-b border-border pb-3 text-xl font-bold text-text-primary">
          {t("details.summary", "Invoice Summary")}
        </h2>

        <div className="space-y-4">
          <Row
            label={t("subtotal", "Subtotal")}
            value={formatPrice(order.subTotal)}
          />

          <Row
            label={t("shipping.costLabel", "Shipping")}
            value={
              isFreeShipping ? (
                <span className="rounded-card bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {t("shipping.free", "Free")}
                </span>
              ) : (
                formatPrice(order.shippingCost)
              )
            }
          />

          {order.discountAmount > 0 && (
            <Row
              label={t("discount", "Discount")}
              value={`-${formatPrice(order.discountAmount)}`}
            />
          )}

          <hr className="my-2 border-border" />

          <Row
            label={t("total", "Total")}
            value={formatPrice(order.totalAmount)}
            bold
          />
        </div>

        {/* Payment Method Box */}
        <div className="mt-8 rounded-card border border-border bg-surface-secondary p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <CreditCard size={20} className="text-primary" />
              <div>
                <p className="text-xs font-medium text-text-secondary">
                  {t("details.payment", "Payment Method")}
                </p>
                <p className="text-sm font-bold text-text-primary">
                  {order.paymentMethod}
                </p>
              </div>
            </div>
            <span
              className={`rounded-card px-2.5 py-1 text-xs font-bold ${
                isPaid
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
              }`}
            >
              {t(`paymentStatus.${order.paymentStatus}`, {
                defaultValue: order.paymentStatus,
              })}
            </span>
          </div>
        </div>

        {/* Manual Transfer Details */}
        {order.payment && <OrderTransferDetailsCard payment={order.payment} />}

        {order.notes && (
          <div className="mt-4 rounded-card border border-border bg-surface-secondary p-4 text-xs">
            <span className="mb-1 block font-bold text-text-primary">
              {t("details.notes", "Customer Notes:")}
            </span>
            <p className="leading-relaxed text-text-secondary">{order.notes}</p>
          </div>
        )}
      </div>
    </aside>
  );
}