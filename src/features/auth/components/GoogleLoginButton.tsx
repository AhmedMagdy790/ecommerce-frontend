import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LoaderCircle } from "lucide-react";
import { env } from "@/config/config";

interface GoogleLoginButtonProps {
  disabled?: boolean;
  isSubmitting?: boolean;
  onCredentialSuccess: (credential: string) => Promise<void> | void;
  onError?: (message: string) => void;
}

export const GoogleLoginButton = ({
  disabled = false,
  isSubmitting = false,
  onCredentialSuccess,
  onError,
}: GoogleLoginButtonProps) => {
  const { t } = useTranslation("auth");
  const { t: tc } = useTranslation("common");

  const buttonRef = useRef<HTMLDivElement>(null);
  const initializedClientRef = useRef<string | null>(null);
  const successRef = useRef(onCredentialSuccess);
  const errorRef = useRef(onError);
  const tRef = useRef(t);
  const credentialInProgressRef = useRef(false);

  const [isInitializing, setIsInitializing] = useState(true);
  const [isCredentialSubmitting, setIsCredentialSubmitting] = useState(false);

  const isRequesting = isSubmitting || isCredentialSubmitting;

  useEffect(() => {
    successRef.current = onCredentialSuccess;
    errorRef.current = onError;
    tRef.current = t;
  }, [onCredentialSuccess, onError, t]);

  useEffect(() => {
    const clientId =
      env.VITE_GOOGLE_CLIENT_ID || import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId || !buttonRef.current) {
      setIsInitializing(false);
      errorRef.current?.(
        tRef.current("googleNotReady", "Google sign-in is unavailable.")
      );
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let timeoutId: number | undefined;

    const initializeGoogle = () => {
      if (cancelled) return;

      const googleIdentity = window.google?.accounts?.id;
      const container = buttonRef.current;

      if (!googleIdentity || !container) {
        attempts++;
        if (attempts < 30) {
          timeoutId = window.setTimeout(initializeGoogle, 100);
        } else {
          setIsInitializing(false);
          errorRef.current?.(
            tRef.current("googleNotReady", "Google sign-in is unavailable.")
          );
        }
        return;
      }

      if (initializedClientRef.current !== clientId) {
        googleIdentity.initialize({
          client_id: clientId,
          use_fedcm_for_button: true,
          itp_support: true,
          cancel_on_tap_outside: false,
          callback: async (response) => {
            if (credentialInProgressRef.current) return;

            if (!response.credential) {
              errorRef.current?.(
                tRef.current("googleLoginFailed", "Google sign-in failed.")
              );
              return;
            }

            credentialInProgressRef.current = true;
            setIsCredentialSubmitting(true);

            try {
              await successRef.current(response.credential);
            } catch (error) {
              errorRef.current?.(
                error instanceof Error
                  ? error.message
                  : tRef.current("googleLoginFailed", "Google sign-in failed.")
              );
            } finally {
              credentialInProgressRef.current = false;
              setIsCredentialSubmitting(false);
            }
          },
        });
        initializedClientRef.current = clientId;
      }

      const measuredWidth = Math.min(
        380,
        Math.max(220, Math.floor(container.clientWidth || 320))
      );

      container.replaceChildren();
      googleIdentity.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: measuredWidth,
      });

      setIsInitializing(false);
    };

    setIsInitializing(true);
    initializeGoogle();

    return () => {
      cancelled = true;
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  const showSkeleton = isInitializing && !isRequesting;
  const isHidden = isInitializing || isRequesting;

  return (
    <div className="relative min-h-11 w-full" aria-busy={isHidden}>
      <div
        ref={buttonRef}
        className={`flex min-h-11 w-full justify-center transition-opacity ${isHidden ? "invisible" : ""
          } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      />

      {showSkeleton && (
        <div
          role="status"
          aria-label={tc("loading", "Loading...")}
          className="absolute inset-0 mx-auto max-w-[380px] animate-pulse rounded bg-border"
        />
      )}

      {isRequesting && (
        <div
          role="status"
          className="absolute inset-0 mx-auto flex max-w-[380px] items-center justify-center gap-2 rounded border border-border bg-card"
        >
          <LoaderCircle size={18} className="animate-spin text-primary" />
          <span className="text-sm">
            {t("googleSigningIn", "Signing in...")}
          </span>
        </div>
      )}
    </div>
  );
}