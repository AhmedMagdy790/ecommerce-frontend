import { useInventoryTable } from "./useInventoryTable";
import { useInventoryActions } from "./useInventoryActions";
import { useModal } from "@/shared/hooks/useModal";
import type { Inventory } from "../../model/types/inventory.types";

export function useInventoryPage() {
  const table = useInventoryTable();
  const modal = useModal<Inventory>();
  const actions = useInventoryActions();

  return {
    ...table,
    ...modal,
    ...actions,
  };
}