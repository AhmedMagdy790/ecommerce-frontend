// src/feature/navigation/dashboard/hook/useNavigationPage.ts

import { useModal } from "@/shared/hooks/useModal";
import { useNavigationTable } from "./useNavigationTable";
import { useNavigationActions } from "./useNavigationActions";
import { usePublishNavigationSnapshots } from "@/features/cms/navigation/dashboard/hook/usePublishNavigationSnapshots";
import type { TranslatedText } from "@/shared/types/types";
import type { NavMenu } from "../../model/types/navigation.types";
import type { PublishNavigationSnapshotPayload } from "@/features/cms/navigation/api/navigationSnapshot.service";

export function useNavigationPage() {
  const table = useNavigationTable();
  const modal = useModal<NavMenu<TranslatedText>>();
  const actions = useNavigationActions();
  const publishMutation = usePublishNavigationSnapshots();

  const publishSnapshots = (payload?: PublishNavigationSnapshotPayload) => {
    return publishMutation.mutateAsync(payload ?? {});
  };

  return {
    ...table,
    ...modal,
    ...actions,
    publishSnapshots,
    isPublishingSnapshots: publishMutation.isPending,
    publishSnapshotError: publishMutation.error,
  };
}