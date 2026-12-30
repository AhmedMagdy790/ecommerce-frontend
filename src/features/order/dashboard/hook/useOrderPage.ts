import { useOrderTable } from "./useOrderTable";
import { useOrderActions } from "./useOrderActions";
import { useModal } from "@/shared/hooks/useModal";
import type { Order } from "../../model/types/order.types";
import type { TranslatedText } from "@/shared/types/types";

export function useOrderPage() {
  const table = useOrderTable();
  const actions = useOrderActions(table.showTrashed);

  const detailsModal = useModal<Order<TranslatedText>>();
  const statusModal = useModal<Order<TranslatedText>>();


  return {
    ...table,
    ...actions,

    detailsModalMode: detailsModal.mode,
    isDetailsModalOpen: detailsModal.isOpen,
    selectedOrderForDetails: detailsModal.editingItem,
    openDetailsModal: detailsModal.openEditModal,
    openCreateOrderModal: detailsModal.openCreateModal,
    closeDetailsModal: detailsModal.closeModal,

    statusModalMode: statusModal.mode,
    isStatusModalOpen: statusModal.isOpen,
    selectedOrder: statusModal.editingItem,
    openStatusModal: statusModal.openEditModal,
    closeStatusModal: statusModal.closeModal,
  };
}