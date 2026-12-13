
import {
    useEffect,
    useRef,
    type ReactNode,
} from "react";

import { useQueryClient } from "@tanstack/react-query";

import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { useCartStore } from "@/features/cart/model/store/cart.store";
import cartService from "@/features/cart/services/cartService";
import type { ICartItem } from "@/features/cart/model/types/cart.types";

interface CartSyncProviderProps {
    children: ReactNode;
}

export const CartSyncProvider = ({
    children,
}: CartSyncProviderProps) => {
    const queryClient = useQueryClient();

    const userId = useAuthStore((state) => state.user?.id);
    const isInitialized = useAuthStore((state) => state.isInitialized);

    const guestCartItems = useCartStore((state) => state.items);
    const isSyncing = useCartStore((state) => state.isSyncing);

    const getOrCreatePendingMerge = useCartStore(
        (state) => state.getOrCreatePendingMerge
    );

    const setIsSyncing = useCartStore(
        (state) => state.setIsSyncing
    );

    const completeGuestCartMerge = useCartStore(
        (state) => state.completeGuestCartMerge
    );

    const retryGuestCartSync = useCartStore(
        (state) => state.retryGuestCartSync
    );

    // Prevent duplicate requests, including StrictMode effect replay.
    const requestInProgress = useRef(false);

    const lastAttempt = useRef<{
        mergeId: string;
        retryVersion: number;
    } | null>(null);

    useEffect(() => {
        if (
            !isInitialized ||
            userId == null ||
            guestCartItems.length === 0 ||
            isSyncing ||
            requestInProgress.current
        ) {
            return;
        }

        const syncGuestCart = async () => {
            try {
                const pendingMerge = getOrCreatePendingMerge(userId);

                // Skip only if this exact merge was already attempted
                // with the same retry version.
                if (
                    lastAttempt.current?.mergeId === pendingMerge.mergeId &&
                    lastAttempt.current?.retryVersion === retryGuestCartSync
                ) {
                    return;
                }

                lastAttempt.current = {
                    mergeId: pendingMerge.mergeId,
                    retryVersion: retryGuestCartSync,
                };

                requestInProgress.current = true;
                setIsSyncing(true);

                const mergedCart = await cartService.mergeCart({
                    merge_id: pendingMerge.mergeId,
                    items: pendingMerge.items,
                });

                // Do not update another user's cart after an account switch.
                const currentUserId = useAuthStore.getState().user?.id;

                if (currentUserId !== userId) {
                    return;
                }

                queryClient.setQueryData<ICartItem[]>(
                    ["cart", userId],
                    mergedCart
                );

                completeGuestCartMerge();
            } catch (error) {
                console.error(
                    "[CART SYNC] Guest cart merge failed:",
                    error
                );
            } finally {
                setIsSyncing(false);
                requestInProgress.current = false;
            }
        };

        void syncGuestCart();
    }, [
        isInitialized,
        userId,
        guestCartItems,
        isSyncing,
        retryGuestCartSync,
        getOrCreatePendingMerge,
        setIsSyncing,
        completeGuestCartMerge,
        queryClient,
    ]);

    return <>{children}</>;
};

export default CartSyncProvider;