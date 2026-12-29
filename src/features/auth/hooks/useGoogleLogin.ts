import { useCallback, useState } from "react";
import { useAuthStore } from "../model/store/useAuthStore";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useGoogleLogin = () => {
    const loginWithGoogle = useAuthStore(
        (state) => state.loginWithGoogle
    );

    const isGoogleLoading = useAuthStore(
        (state) => state.isLoading
    );

    const [googleError, setGoogleError] = useState<string | null>(null);

    const handleGoogleCredential = useCallback(
        async (credential: string) => {
            // Prevent duplicate requests.
            if (useAuthStore.getState().isLoading) return;

            setGoogleError(null);

            try {
                await loginWithGoogle(credential);
            } catch (error: unknown) {
                setGoogleError(
                    getErrorMessage(
                        error,
                        "Google login failed. Please try again."
                    )
                );
            }
        },
        [loginWithGoogle]
    );

    const handleGoogleError = useCallback((message: string) => {
        setGoogleError(message);
    }, []);

    return {
        handleGoogleCredential,
        handleGoogleError,
        isGoogleLoading,
        googleError,
    };
};