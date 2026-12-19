import { useCallback, useMemo } from "react";
import { ArchiveRestore, CreditCard, PlusIcon, Trash2 } from "lucide-react";
import DataTable from "@/shared/components/DataTable/DataTable";
import { useLang } from "@/shared/context/LanguageContext";
import { useTranslation } from "react-i18next";
import { getPaymentGatewayColumns } from "../constants/paymentGatewayColumns";
import type { PaymentGateway } from "../../model/types/payment.types";
import { usePaymentGatewayPage } from "../../hooks/usePaymentGatewayPage";
import PaymentStats from "../components/PaymentStats";
import PaymentGatewayModal from "../components/PaymentGatewayModal";
import type { TranslatedText } from "@/shared/types/types";
import { PageHeader, type PageHeaderAction } from "@/shared/components/PageHeader";

type GatewayRow = PaymentGateway<TranslatedText>;

export default function PaymentGatewaysPage() {
  const { t } = useTranslation("payment");
  const { lang } = useLang();

  const {
    currentData,
    stats,
    isLoading,
    pagination,
    showTrashed,
    setShowTrashed,
    handleServerFilterOrPageChange,
    reload,
    paymentFilters,

    isOpen: isModalOpen,
    editingItem: editingGateway,
    openCreateModal,
    openEditModal,
    closeModal,

    handleDelete,
    handleRestore,
    handleStatusChange,
    togglingId,
  } = usePaymentGatewayPage();

  const handleDeleteRow = useCallback(
    (item: GatewayRow) => handleDelete(item.id),
    [handleDelete]
  );

  const handleRestoreRow = useCallback(
    (item: GatewayRow) => handleRestore(item.id),
    [handleRestore]
  );

  const columns = useMemo(
    () =>
      getPaymentGatewayColumns({
        t,
        lang,
        showTrashed,
        togglingId,
        onStatusChange: handleStatusChange,
      }),
    [t, lang, showTrashed, togglingId, handleStatusChange]
  );

  const headerActions = useMemo<PageHeaderAction[]>(
    () => [
      {
        id: "toggle-trashed",
        label: showTrashed ? t("view_active") : t("view_trashed"),
        icon: showTrashed ? ArchiveRestore : Trash2,
        variant: showTrashed ? "outline" : "secondary",
        active: showTrashed,
        onClick: () => setShowTrashed(!showTrashed),
      },
      {
        id: "add-gateway",
        label: t("addGateway"),
        icon: PlusIcon,
        variant: "primary",
        hidden: Boolean(showTrashed),
        onClick: openCreateModal,
      },
    ],
    [showTrashed, setShowTrashed, t, openCreateModal]
  );

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header & Actions */}
      <PageHeader
        title={t("manageGateways")}
        icon={CreditCard}
        actions={headerActions}
      />

      {stats && <PaymentStats stats={stats} />}

      {/* DataTable Component */}
      <DataTable<GatewayRow>
        data={currentData}
        loading={isLoading}
        showTrashed={showTrashed}
        meta={pagination}
        onRefresh={reload}
        paginationMode={pagination?.type || "server"}
        filterSideServer={handleServerFilterOrPageChange}
        columns={columns}
        filterFields={paymentFilters}
        onDelete={handleDeleteRow}
        onEdit={(item) => openEditModal(item)}
        onRestore={handleRestoreRow}
      />

      {/* Payment Gateway Modal (Create / Edit) */}
      <PaymentGatewayModal
        isOpen={isModalOpen}
        closeModal={closeModal}
        gateway={editingGateway as GatewayRow | null | undefined}
      />
    </div>
  );
}