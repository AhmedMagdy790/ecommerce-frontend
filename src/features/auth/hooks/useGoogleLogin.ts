import { useCallback, useState } from "react";
import { useAuthStore } from "../model/store/useAuthStore";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useGoogleLogin = (onSuccess?: () => void) => {
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [googleError, setGoogleError] = useState<string | null>(null);

  const clearGoogleError = useCallback(() => {
    setGoogleError(null);
  }, []);

  const handleGoogleCredential = useCallback(
    async (credential: string) => {
      if (!credential || useAuthStore.getState().isLoading) return;

      setGoogleError(null);
      setIsGoogleLoading(true);

      try {
        await loginWithGoogle(credential);
        onSuccess?.();
      } catch (error: unknown) {
        setGoogleError(
          getErrorMessage(error, "Google login failed. Please try again."),
        );
      } finally {
        setIsGoogleLoading(false);
      }
    },
    [loginWithGoogle, onSuccess],
  );

  const handleGoogleError = useCallback((message: string) => {
    setGoogleError(message);
  }, []);

  return {
    handleGoogleCredential,
    handleGoogleError,
    clearGoogleError,
    isGoogleLoading,
    googleError,
  };
};