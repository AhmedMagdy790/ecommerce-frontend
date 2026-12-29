import { useCallback, useState } from "react";
import { useAuthStore } from "../model/store/useAuthStore";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useGoogleLogin = () => {
    const loginWithGoogle = useAuthStore(
        (state) => state.loginWithGoogle
    );

    const isLoading = useAuthStore(
        (state) => state.isLoading
    );

    const [googleError, setGoogleError] = useState<string | null>(null);

    const handleGoogleCredential = useCallback(async (credential: string) => {
        setGoogleError(null);

        try {
            await loginWithGoogle(credential);
        } catch (error: unknown) {
            setGoogleError(
                getErrorMessage(error, "Google login failed. Please try again.")
            );
        }
    }, [loginWithGoogle]);

    return {
        handleGoogleCredential,
        isGoogleLoading: isLoading,
        googleError,
    };
};