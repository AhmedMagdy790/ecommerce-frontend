import { useEffect, useState } from "react";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export function useResendVerification(email: string, initialCooldown = 0, seconds = 60) {
  const resend = useAuthStore((s) => s.resendVerificationEmail);
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const send = async () => {
    setIsSending(true);
    setIsSent(false);
    setError(null);
    try {
      await resend({ email });
      setIsSent(true);
      setCooldown(seconds);
    } catch (err) {
      setError(getErrorMessage(err, "تعذر إرسال الرابط."));
    } finally {
      setIsSending(false);
    }
  };

  return { send, cooldown, isSending, isSent, error };
}