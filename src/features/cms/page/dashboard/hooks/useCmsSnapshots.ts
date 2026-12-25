// src/features/cms/page/model/hooks/useCmsSnapshots.ts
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
      queryClient.invalidateQueries({ queryKey: cmsSnapshotKeys.all }),
      queryClient.invalidateQueries({ queryKey: ["cms", "pages"] }),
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

  const publishPageMutation = useMutation({
    mutationFn: async ({
      slug,
      payload,
    }: {
      slug: string;
      payload?: Omit<CmsSnapshotPayload, "slugs">;
    }) => {
      const res = await pageServices.publishPageSnapshot(slug, payload);
      return res.data.report;
    },
    onSuccess: invalidateRelated,
  });

  const lastReport =
    syncMutation.data ?? publishMutation.data ?? publishPageMutation.data ?? null;

  const isSubmitting =
    syncMutation.isPending ||
    publishMutation.isPending ||
    publishPageMutation.isPending;

  const error =
    syncMutation.error ??
    publishMutation.error ??
    publishPageMutation.error ??
    optionsQuery.error ??
    null;

  return {
    options: optionsQuery.data ?? null,
    isLoadingOptions: optionsQuery.isFetching,
    refetchOptions: optionsQuery.refetch,

    syncSnapshots: syncMutation.mutateAsync,
    publishSnapshots: publishMutation.mutateAsync,
    publishPage: publishPageMutation.mutateAsync,

    report: lastReport,
    isSubmitting,
    error,
    resetReports: () => {
      syncMutation.reset();
      publishMutation.reset();
      publishPageMutation.reset();
    },
  };
}