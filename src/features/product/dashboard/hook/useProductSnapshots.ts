import { useMutation, useQueryClient } from "@tanstack/react-query";
import productServices from "../../api/product.service";

export const productSnapshotKeys = {
    all: ["shop", "snapshots"] as const,
};

interface UseProductSnapshotsOptions {
    onSuccess?: () => void;
}

export function useProductSnapshots(hookOpts?: UseProductSnapshotsOptions) {
    const queryClient = useQueryClient();

    const invalidateRelated = async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: productSnapshotKeys.all,
            }),
            queryClient.invalidateQueries({
                queryKey: ["products"],
            }),
        ]);

        hookOpts?.onSuccess?.();
    };

    const publishMutation = useMutation({
        mutationFn: (force: boolean = false) =>
            productServices.publishSnapshot(force),

        onSuccess: invalidateRelated,
    });

    return {
        publishSnapshot: publishMutation.mutateAsync,
        report: publishMutation.data?.data ?? null,
        isSubmitting: publishMutation.isPending,
        error: publishMutation.error,
        resetReport: publishMutation.reset,
    };
}