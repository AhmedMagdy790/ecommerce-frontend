// src/features/order/dashboard/components/OrderActionsModal.tsx
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArchiveRestore, Trash2 } from "lucide-react";

import BaseModel from "@/shared/components/BaseModal";
import CustomSelect from "@/shared/components/CustomSelect";
import type { IModal, TranslatedText } from "@/shared/types/types";
import type { Order, OrderStatus } from "../../model/types/order.types";
import { ORDER_PAYMENT_STATUSES, type OrderPaymentStatus } from "../../model/types/order.payment.types";
import type { UpdateOrderPaymentStatusDto, UpdateOrderStatusDto } from "../../model/types/order.dto";

export interface IOrderActionsModal extends IModal {
  order?: Order<TranslatedText> | null;
  showTrashed?: boolean;
  onStatusChange: (orderId: number | string, status: UpdateOrderStatusDto) => Promise<void> | void;
  onPaymentStatusChange?: (
    orderId: number | string,
    payload: UpdateOrderPaymentStatusDto
  ) => Promise<void> | void;
  onDelete?: (orderId: number | string) => Promise<void> | void;
  onRestore?: (orderId: number | string) => Promise<void> | void;
  isSubmitting?: boolean;
}

export default function OrderActionsModal({
  isOpen,
  closeModal,
  order,
  showTrashed = false,
  onStatusChange,
  onPaymentStatusChange,
  onDelete,
  onRestore,
  isSubmitting = false,
}: IOrderActionsModal) {
  const { t } = useTranslation();

  console.log("selectedOrder", order)

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(
    order?.status ?? "pending"
  );

  const [selectedPaymentStatus, setSelectedPaymentStatus] =
    useState<OrderPaymentStatus>(
      order?.payment?.status ?? "unpaid"
    );
    
  const [submitError, setSubmitError] = useState<string | null>(null);
  

  const statusOptions = useMemo(
    () => [
      { label: `⏳ ${t("order_status.pending", "Pending")}`, value: "pending" },
      { label: `🔄 ${t("order_status.processing", "Processing")}`, value: "processing" },
      { label: `🚚 ${t("order_status.shipped", "Shipped")}`, value: "shipped" },
      { label: `✅ ${t("order_status.completed", "Completed")}`, value: "completed" },
      { label: `❌ ${t("order_status.cancelled", "Cancelled")}`, value: "cancelled" },
      { label: `↩️ ${t("order_status.returned", "Returned")}`, value: "returned" },
    ],
    [t]
  );

  const paymentStatusOptions = useMemo(
    () =>
      ORDER_PAYMENT_STATUSES.map((status) => ({
        label: t(`payment_status.${status}`, status),
        value: status,
      })),
    [t]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (order?.id == null) {
      closeModal();
      return;
    }

    const statusChanged = selectedStatus !== order.status;

    const paymentChanged =
      selectedPaymentStatus !== (order.payment?.status ?? "unpaid");


    if (!statusChanged && !paymentChanged) {
      closeModal();
      return;
    }

    setSubmitError(null);

    console.log("statusChanged", statusChanged)
    console.log("selectedPaymentStatus", selectedPaymentStatus)
    console.log("selectedStatus", selectedStatus)

    try {
      if (statusChanged) {

        await onStatusChange(order.id, {
          status: selectedStatus,
        });
      }

      if (paymentChanged && onPaymentStatusChange) {

        await onPaymentStatusChange?.(order.id, {
          payment_status: selectedPaymentStatus,
        });
      }

      closeModal();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : t("order.updateStatusError", "Failed to update order status");

      setSubmitError(message);
    }
  };

  const handleLifecycleAction = async () => {
    if (order?.id == null) return;

    const action = showTrashed ? onRestore : onDelete;
    if (!action) return;

    setSubmitError(null);

    try {
      await action(order.id);
      closeModal();
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : t("order.lifecycleError", "Failed to update order lifecycle")
      );
    }
  };

  if (!isOpen) return null;

  const canRunLifecycle = Boolean(
    order?.id && ((showTrashed && onRestore) || (!showTrashed && onDelete))
  );

  return (
    <BaseModel
      isOpen={isOpen}
      isLoading={isSubmitting}
      closeModal={closeModal}
      action={
        <div className="flex items-center justify-between gap-2 w-full">
          <div>
            {canRunLifecycle && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleLifecycleAction}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium disabled:opacity-50 ${
                  showTrashed
                    ? "border border-[var(--border)] text-[var(--text-primary)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-hover)]"
                    : "bg-rose-600 text-white hover:bg-rose-700"
                }`}
              >
                {showTrashed ? (
                  <>
                    <ArchiveRestore className="w-4 h-4" />
                    {t("actions.restore", "Restore")}
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    {t("actions.delete", "Delete")}
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={closeModal}
              disabled={isSubmitting}
              className="px-4 py-2 border border-[var(--border)] rounded-xl text-sm font-medium text-[var(--text-primary)] bg-[var(--surface-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-50"
            >
              {t("buttons.cancel", "Cancel")}
            </button>
            <button
              type="button"
              disabled={isSubmitting || !order}
              onClick={handleSubmit}
              className="px-4 py-2 bg-[var(--brand-primary)] text-[var(--text-inverse)] rounded-xl text-sm font-semibold hover:bg-[var(--brand-primary-hover)] disabled:opacity-50"
            >
              {isSubmitting ? t("common.saving", "Saving...") : t("common.save", "Save Changes")}
            </button>
          </div>
        </div>
      }
      title={t("order.actionsModalTitle", "Order Actions")}
      description={`${t("order.orderNumber", "Order Number")}: ${order?.order_number ?? ""}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="py-3 space-y-4">
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            {t("order.columns.status", "Status")}
          </label>
          <CustomSelect
            disabled={isSubmitting || !order}
            placeholder={t("order.selectStatus", "Select status...")}
            options={statusOptions}
            value={selectedStatus}
            onChange={(val) => setSelectedStatus(val as OrderStatus)}
          />
        </div>

        {onPaymentStatusChange && (
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              {t("order.columns.paymentStatus", "Payment Status")}
            </label>
            <CustomSelect
              disabled={isSubmitting || !order}
              placeholder={t("order.selectPaymentStatus", "Select payment status...")}
              options={paymentStatusOptions}
              value={selectedPaymentStatus}
              onChange={(val) => setSelectedPaymentStatus(val as OrderPaymentStatus)}
            />
          </div>
        )}

        {submitError && (
          <p className="text-sm text-[var(--danger)]" role="alert">
            {submitError}
          </p>
        )}
      </form>
    </BaseModel>
  );
}