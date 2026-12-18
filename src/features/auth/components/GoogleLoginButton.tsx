import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LoaderCircle } from "lucide-react";
import { env } from "@/config/config";
import type { GoogleTokenClient } from "@/shared/types/google";


interface GoogleLoginButtonProps {
  disabled?: boolean;
  isSubmitting?: boolean;
  onTokenSuccess: (accessToken: string) => Promise<void> | void;
  onError?: (message: string) => void;
}

export const GoogleLoginButton = ({
  disabled = false,
  isSubmitting = false,
  onTokenSuccess,
  onError,
}: GoogleLoginButtonProps) => {
  const { t } = useTranslation("auth");
  const [isOpeningPopup, setIsOpeningPopup] = useState(false);

  const tokenClientRef = useRef<GoogleTokenClient | null>(null);
  const onSuccessRef = useRef(onTokenSuccess);
  const onErrorRef = useRef(onError);
  const tRef = useRef(t);

  useEffect(() => {
    onSuccessRef.current = onTokenSuccess;
    onErrorRef.current = onError;
    tRef.current = t;
  }, [onTokenSuccess, onError, t]);

  const isBusy = disabled || isSubmitting || isOpeningPopup;

  useEffect(() => {
    const clientId =
      env.VITE_GOOGLE_CLIENT_ID || import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    let cancelled = false;
    let attempts = 0;
    let timeoutId: number | undefined;

    const initClient = () => {
      if (cancelled) return;

      const oauth2 = window.google?.accounts?.oauth2;
      if (!oauth2) {
        attempts += 1;
        if (attempts < 30) {
          timeoutId = window.setTimeout(initClient, 100);
        }
        return;
      }

      tokenClientRef.current = oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid email profile",
        callback: async (response) => {
          setIsOpeningPopup(false);

          if (response.error || !response.access_token) {
            onErrorRef.current?.(
              tRef.current(
                "googleLoginFailed",
                "Google sign-in was cancelled or failed."
              )
            );
            return;
          }

          await onSuccessRef.current(response.access_token);
        },
        error_callback: () => {
          setIsOpeningPopup(false);
          onErrorRef.current?.(
            tRef.current(
              "googleLoginFailed",
              "Google sign-in was cancelled or failed."
            )
          );
        },
      });
    };

    initClient();

    return () => {
      cancelled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, []);

  const handleClick = useCallback(() => {
    if (isBusy) return;

    if (!tokenClientRef.current) {
      onErrorRef.current?.(
        tRef.current("googleNotReady", "Google sign-in is still loading.")
      );
      return;
    }

    setIsOpeningPopup(true);
    tokenClientRef.current.requestAccessToken({ prompt: "" });
  }, [isBusy]);

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isBusy}
      aria-busy={isBusy}
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-text-primary transition hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isBusy ? (
        <>
          <LoaderCircle size={18} className="animate-spin text-primary" />
          <span>{t("signingIn", "Signing in...")}</span>
        </>
      ) : (
        <span>{t("continueWithGoogle", "Continue with Google")}</span>
      )}
    </button>
  );
};