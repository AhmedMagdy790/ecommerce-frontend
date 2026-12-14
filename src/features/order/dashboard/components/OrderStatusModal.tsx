// src/features/order/dashboard/components/OrderStatusModal.tsx
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import BaseModel from "@/shared/components/BaseModal";
import CustomSelect from "@/shared/components/CustomSelect";
import type { IModal, TranslatedText } from "@/shared/types/types";
import type { Order, OrderStatus } from "../../model/types/order.types";

interface IOrderStatusModal extends IModal {
  order?: Order<TranslatedText> | null;
  onStatusChange: (orderId: number | string, status: OrderStatus) => Promise<void> | void;
  isSubmitting?: boolean;
}

export default function OrderStatusModal({
  isOpen,
  closeModal,
  order,
  onStatusChange,
  isSubmitting = false,
}: IOrderStatusModal) {
  const { t } = useTranslation();

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(
    order?.status ?? "pending"
  );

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !order.id || !selectedStatus || selectedStatus === order.status) {
      closeModal();
      return;
    }

    await onStatusChange(order.id, selectedStatus);
    closeModal();
  };

  if (!isOpen) return null;

  return (
    <BaseModel
      isOpen={isOpen}
      isLoading={isSubmitting}
      closeModal={closeModal}
      action={
        <div className="flex gap-2 justify-end w-full">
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
      }
      title={t("order.updateStatusTitle", "Update Order Status")}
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
      </form>
    </BaseModel>
  );
}