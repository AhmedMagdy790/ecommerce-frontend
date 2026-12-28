import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { MailCheck, RefreshCw } from "lucide-react";
import AuthStatusCard, { authButton } from "@/features/auth/components/AuthStatusCard";
import { useResendVerification } from "@/features/auth/hooks/useResendVerification";

export default function CheckEmailPage() {
  const { t } = useTranslation("auth");
  const { state } = useLocation();
    const email: string = state.email;
    const { send, cooldown, isSending, isSent, error } =
    useResendVerification(email, state.justRegistered ? 60 : 0);

  return (
    <AuthStatusCard
      icon={<MailCheck size={32} />}
      title={t("verifyEmailTitle", "Verify your email")}
      description={t("verifySentToEmail", { email, defaultValue: "We sent a verification link to {{email}}." })}
    >
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      {isSent && <p role="status" className="text-sm">{t("verificationResent", "Request received. Check your inbox.")}</p>}
      <button type="button" onClick={send} disabled={isSending || cooldown > 0} className={authButton}>
        <RefreshCw size={18} className={isSending ? "animate-spin" : ""} />
        {cooldown > 0
          ? t("resendInSeconds", { seconds: cooldown, defaultValue: "Resend link in {{seconds}}s" })
          : t("resendVerificationEmail", "Resend verification email")}
      </button>
      <Link to="/auth/login" className="block text-center text-sm font-semibold text-primary">
        {t("backToSignIn", "Back to Sign In")}
      </Link>
    </AuthStatusCard>
  );
}