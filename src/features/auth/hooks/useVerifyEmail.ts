import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { getErrorMessage } from "@/shared/utils/handleServerError";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";

export type VerifyStatus = "idle" | "verifying" | "success" | "error";

interface UseVerifyEmailOptions {
  verifyUrl?: string | null;
  email?: string | null;
  cooldownSeconds?: number;
}

export const useVerifyEmail = ({
  verifyUrl,
  email,
  cooldownSeconds = 60,
}: UseVerifyEmailOptions) => {
  const { t } = useTranslation("auth");

  const verifyEmail = useAuthStore((state) => state.verifyEmail);
  const resendVerificationEmail = useAuthStore(
    (state) => state.resendVerificationEmail
  );

  const [status, setStatus] = useState<VerifyStatus>(
    verifyUrl ? "verifying" : "idle"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendSuccess, setResendSuccess] = useState(false);

  useEffect(() => {
    if (!verifyUrl) return;

    let cancelled = false;

    const run = async () => {
      setStatus("verifying");
      setErrorMessage(null);

      try {
        await verifyEmail(verifyUrl);
        if (!cancelled) {
          setStatus("success");
        }
      } catch (err: unknown) {
        if (cancelled) return;
        setStatus("error");
        setErrorMessage(
          getErrorMessage(
            err,
            t(
              "verifyFailed",
              "We couldn't verify your email address. Please try again."
            )
          )
        );
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [verifyUrl, verifyEmail, t]);

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = window.setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const resendVerification = useCallback(async () => {
    if (isResending || resendCooldown > 0 || status === "verifying") return;

    setIsResending(true);
    setResendSuccess(false);
    setErrorMessage(null);

    try {
      await resendVerificationEmail(email ? { email } : undefined);
      setResendSuccess(true);
      setResendCooldown(cooldownSeconds);
    } catch (err: unknown) {
      setErrorMessage(
        getErrorMessage(
          err,
          t("resendFailed", "Failed to resend verification email.")
        )
      );
    } finally {
      setIsResending(false);
    }
  }, [
    isResending,
    resendCooldown,
    status,
    email,
    cooldownSeconds,
    resendVerificationEmail,
    t,
  ]);

  return {
    status,
    errorMessage,
    isResending,
    resendCooldown,
    resendSuccess,
    resendVerification,
  };
};