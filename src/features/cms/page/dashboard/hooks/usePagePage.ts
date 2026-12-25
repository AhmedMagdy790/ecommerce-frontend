import { usePageTable } from "./usePageTable";
import { usePageModal } from "./usePageModal";
import { usePageActions } from "./usePageActions";
import { useCmsSnapshots } from "./useCmsSnapshots";

export function usePagePage() {
  const table = usePageTable();
  const modal = usePageModal();
  const actions = usePageActions();
  const snapshots = useCmsSnapshots();

  return {
    ...table,
    ...modal,
    ...actions,
    snapshots
  };
}