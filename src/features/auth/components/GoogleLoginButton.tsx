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

  const [isInitializing, setIsInitializing] = useState(true);

  const isBusy = disabled || isSubmitting || isInitializing;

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

      googleIdentity.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            errorRef.current?.(
              tRef.current("googleLoginFailed", "Google sign-in failed.")
            );
            return;
          }

          await successRef.current(response.credential);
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

      {isInitializing && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-card">
          <LoaderCircle size={18} className="animate-spin text-primary" />
          <span className="text-sm">
            {tc("loading", "Loading...")}
          </span>
        </div>
      )}

      {disabled && !isInitializing && (
        <div className="absolute inset-0 cursor-not-allowed" />
      )}
    </div>
  );
};