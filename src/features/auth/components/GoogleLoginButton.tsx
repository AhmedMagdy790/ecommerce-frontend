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
  const successRef = useRef(onCredentialSuccess);
  const errorRef = useRef(onError);
  const tRef = useRef(t);

  const credentialInProgressRef = useRef(false);

  const [isInitializing, setIsInitializing] = useState(true);
  const [isCredentialSubmitting, setIsCredentialSubmitting] =
    useState(false);

  const isRequesting = isSubmitting || isCredentialSubmitting;
  const isBusy = disabled || isInitializing || isRequesting;

  useEffect(() => {
    successRef.current = onCredentialSuccess;
    errorRef.current = onError;
    tRef.current = t;
  }, [onCredentialSuccess, onError, t]);

  useEffect(() => {
    const clientId =
      env.VITE_GOOGLE_CLIENT_ID ||
      import.meta.env.VITE_GOOGLE_CLIENT_ID;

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

      if (!googleIdentity) {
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

      console.info("[Google Auth]", {
        event: "initialized",
        clientIdConfigured: Boolean(clientId),
        buttonContainerReady: Boolean(buttonRef.current),
      });

      googleIdentity.initialize({
        client_id: clientId,
        use_fedcm_for_button: true,

        callback: async (response) => {
          console.info("[Google Auth]", {
            event: "credential_received",
            credentialExists: Boolean(response.credential),
          });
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
            console.info("[Google Auth] Credential received. Sending to backend...");
            await successRef.current(response.credential);
            console.info("[Google Auth] Backend request completed.");
          } catch (error) {
            errorRef.current?.(
              error instanceof Error
                ? error.message
                : tRef.current(
                    "googleLoginFailed",
                    "Google sign-in failed."
                  )
            );
          } finally {
            credentialInProgressRef.current = false;
            setIsCredentialSubmitting(false);
          }
        },
      });

      if (buttonRef.current) {
        buttonRef.current.replaceChildren();

        googleIdentity.renderButton(buttonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 380,
        });
      }

      setIsInitializing(false);
    };

    setIsInitializing(true);
    initializeGoogle();

    return () => {
      cancelled = true;

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }

      buttonRef.current?.replaceChildren();
    };
  }, []);

  return (
    <div className="relative w-full">
      <div
        ref={buttonRef}
        aria-busy={isBusy}
        className={`flex min-h-11 w-full justify-center overflow-hidden ${
          isBusy ? "pointer-events-none opacity-60" : ""
        }`}
      />

      {(isInitializing || isRequesting) && (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-xl bg-card/90"
        >
          <LoaderCircle
            size={18}
            className="animate-spin text-primary"
          />

          <span className="text-sm">
            {isInitializing
              ? tc("loading", "Loading...")
              : t("googleSigningIn", "Signing in...")}
          </span>
        </div>
      )}

      {disabled && !isBusy && (
        <div className="absolute inset-0 z-10 cursor-not-allowed" />
      )}
    </div>
  );
};