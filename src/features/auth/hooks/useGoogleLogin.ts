import { useCallback, useState } from "react";
import { useAuthStore } from "../model/store/useAuthStore";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useGoogleLogin = () => {
    const loginWithGoogle = useAuthStore(
        (state) => state.loginWithGoogle
    );

    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [googleError, setGoogleError] = useState<string | null>(null);

    const handleGoogleCredential = useCallback(async (credential: string) => {
        setGoogleError(null);
        setIsGoogleLoading(true);

        try {
            await loginWithGoogle(credential);
        } catch (error: unknown) {
            setGoogleError(
                getErrorMessage(error, "Google login failed. Please try again.")
            );
        } finally {
            setIsGoogleLoading(false);
        }
    }, [loginWithGoogle]);

    return {
        handleGoogleCredential,
        isGoogleLoading,
        googleError,
    };
};