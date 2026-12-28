import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import pageServices, {
  type CmsSnapshotPayload,
} from "../../api/page.service";

export const cmsSnapshotKeys = {
  all: ["cms", "snapshots"] as const,
  options: () => [...cmsSnapshotKeys.all, "options"] as const,
};

interface UseCmsSnapshotsOptions {
  enabled?: boolean;
  onSuccess?: () => void;
}

export function useCmsSnapshots(hookOpts?: UseCmsSnapshotsOptions) {
  const queryClient = useQueryClient();

  const optionsQuery = useQuery({
    queryKey: cmsSnapshotKeys.options(),
    queryFn: async () => {
      const res = await pageServices.getSnapshotOptions({ force: true });
      return res.data;
    },
    enabled: hookOpts?.enabled ?? true,
    staleTime: 60_000,
  });

  const invalidateRelated = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: cmsSnapshotKeys.all,
      }),
      queryClient.invalidateQueries({
        queryKey: ["cms", "pages"],
      }),
    ]);

    hookOpts?.onSuccess?.();
  };

  const syncMutation = useMutation({
    mutationFn: async (payload?: CmsSnapshotPayload) => {
      const res = await pageServices.syncSnapshots(payload);
      return res.data.report;
    },
    onSuccess: invalidateRelated,
  });

  const publishMutation = useMutation({
    mutationFn: async (payload?: CmsSnapshotPayload) => {
      const res = await pageServices.publishSnapshots(payload);
      return res.data.report;
    },
    onSuccess: invalidateRelated,
  });

  // Reset the previous operation before starting a new one.
  const syncSnapshots = useCallback(
    (payload?: CmsSnapshotPayload) => {
      publishMutation.reset();
      return syncMutation.mutateAsync(payload);
    },
    [syncMutation.mutateAsync, publishMutation.reset]
  );

  const publishSnapshots = useCallback(
    (payload?: CmsSnapshotPayload) => {
      syncMutation.reset();
      return publishMutation.mutateAsync(payload);
    },
    [publishMutation.mutateAsync, syncMutation.reset]
  );

  const lastReport = syncMutation.data ?? publishMutation.data ?? null;

  const isSubmitting =
    syncMutation.isPending || publishMutation.isPending;

  const error =
    syncMutation.error ??
    publishMutation.error ??
    optionsQuery.error ??
    null;

  const resetReports = useCallback(() => {
    syncMutation.reset();
    publishMutation.reset();
  }, [syncMutation.reset, publishMutation.reset]);

  return {
    options: optionsQuery.data ?? null,
    isLoadingOptions: optionsQuery.isFetching,
    refetchOptions: optionsQuery.refetch,

    syncSnapshots,
    publishSnapshots,

    report: lastReport,
    isSubmitting,
    error,
    resetReports,
  };
}

export function useCmsSnapshotsModalController(params: {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const { isOpen, onClose, onSuccess } = params;

  const snapshots = useCmsSnapshots({
    enabled: isOpen,
    onSuccess,
  });

  const handleClose = useCallback(() => {
    if (snapshots.isSubmitting) return;

    snapshots.resetReports();
    onClose();
  }, [snapshots.isSubmitting, snapshots.resetReports, onClose]);

  const handleRefetchOptions = useCallback(() => {
    void snapshots.refetchOptions();
  }, [snapshots.refetchOptions]);

  return {
    modalProps: {
      isOpen,
      onClose: handleClose,
      options: snapshots.options,
      isLoadingOptions: snapshots.isLoadingOptions,
      isSubmitting: snapshots.isSubmitting,
      error: snapshots.error,
      report: snapshots.report,
      onRefetchOptions: handleRefetchOptions,
      onSync: snapshots.syncSnapshots,
      onPublishPage: snapshots.publishSnapshots,
    },

    publishSnapshots: snapshots.publishSnapshots,
  };
}