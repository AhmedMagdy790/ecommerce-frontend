// src/features/order/dashboard/components/OrderPage.tsx
import { useCallback, useMemo } from "react";
import { ClipboardListIcon, PlusIcon, Trash2, ArchiveRestore } from "lucide-react";
import { useTranslation } from "react-i18next";

import DataTable from "@/shared/components/DataTable/DataTable";

import type { Order } from "../../model/types/order.types";

import { getOrderColumns } from "../constants/OrderColumns";
import { useOrderPage } from "../hook/useOrderPage";
import { OrderStats } from "../components/OrderStats";
import { useLang } from "@/shared/context/LanguageContext";
import OrderModal from "../components/OrderModal";
import OrderStatusModal from "../components/OrderStatusModal";
import type { TranslatedText } from "@/shared/types/types";
import { PageHeader, type PageHeaderAction } from "@/shared/components/PageHeader";

export default function OrderPage() {
  const { t } = useTranslation("order");
  const { lang } = useLang();

  const {
    currentData,
    status,
    isLoading,
    pagination,
    showTrashed,
    setShowTrashed,
    handleServerFilterOrPageChange,

    orderFilters,

    isStatusModalOpen,
    selectedOrder,
    openStatusModal,
    closeStatusModal,
    openCreateOrderModal,

    detailsModalMode,
    isDetailsModalOpen,
    selectedOrderForDetails,
    closeDetailsModal,

    handleDelete,
    handleRestore,
    handleStatusChange,
  } = useOrderPage();

  const handleDeleteRow = useCallback(
    (item: Order) => handleDelete(item.id),
    [handleDelete]
  );

  const handleRestoreRow = useCallback(
    (item: Order) => handleRestore(item.id),
    [handleRestore]
  );

  const columns = useMemo(
    () => getOrderColumns(t, lang, openStatusModal),
    [t, lang, openStatusModal]
  );

  const headerActions = useMemo<PageHeaderAction[]>(
    () => [
      {
        id: "toggle-trashed",
        label: showTrashed
          ? t("actions.viewActive", "View Active")
          : t("actions.viewTrashed", "View Trashed"),
        icon: showTrashed ? ArchiveRestore : Trash2,
        variant: showTrashed ? "outline" : "secondary",
        active: showTrashed,
        onClick: () => setShowTrashed(!showTrashed),
      },
      {
        id: "create-order",
        label: t("actions.create", "Create Order"),
        icon: PlusIcon,
        variant: "primary",
        hidden: Boolean(showTrashed),
        onClick: () => openCreateOrderModal(),
      }
    ],
    [showTrashed, setShowTrashed, t, openCreateOrderModal]
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
      <PageHeader
        title={t("page.title", "Order Management")}
        icon={ClipboardListIcon}
        actions={headerActions}
      />

      <OrderStats stats={status} />

      <DataTable<Order<TranslatedText>>
        data={currentData}
        loading={isLoading}
        showTrashed={showTrashed}
        meta={pagination}
        paginationMode={pagination?.type || "server"}
        filterSideServer={handleServerFilterOrPageChange}
        columns={columns}
        filterFields={orderFilters}
        onDelete={handleDeleteRow}
        onRestore={handleRestoreRow}
      />

      {isDetailsModalOpen && (
        <OrderModal
          isOpen={isDetailsModalOpen}
          mode={detailsModalMode}
          closeModal={closeDetailsModal}
          order={selectedOrderForDetails}
        />
      )}

      <OrderStatusModal
        key={`${selectedOrder?.id ?? "none"}-${isStatusModalOpen ? "open" : "closed"}`}
        isOpen={isStatusModalOpen}
        closeModal={closeStatusModal}
        order={selectedOrder}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}