
import { useState } from "react";
import { useAuthStore } from "../model/store/useAuthStore";

export const useGoogleLogin = () => {
    const loginWithGoogle = useAuthStore(
        (state) => state.loginWithGoogle
    );

    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [googleError, setGoogleError] = useState<string | null>(null);

    const handleGoogleCredential = async (credential: string) => {
        setGoogleError(null);
        setIsGoogleLoading(true);

        try {
            await loginWithGoogle(credential);
        } catch (error: any) {
            const message =
                error?.response?.data?.message ||
                "Google login failed. Please try again.";

            setGoogleError(message);
        } finally {
            setIsGoogleLoading(false);
        }
    };

    return {
        handleGoogleCredential,
        isGoogleLoading,
        googleError,
    };
};