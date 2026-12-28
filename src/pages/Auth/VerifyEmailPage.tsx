import { Link, Navigate, useSearchParams } from "react-router";
import { useTranslation } from "react-i18next";
import { LoaderCircle, XCircle } from "lucide-react";
import AuthStatusCard, { authButton } from "@/features/auth/components/AuthStatusCard";
import { useVerifyEmail } from "@/features/auth/hooks/useVerifyEmail";
import { API_ENDPOINTS } from "@/api/endpoints"; // عدّل المسار حسب ملفك

export default function VerifyEmailPage() {
  const { t } = useTranslation("auth");
  const [params] = useSearchParams();
  const [id, hash, expires, signature] = ["id", "hash", "expires", "signature"].map((k) => params.get(k));
  const email = params.get("email");

  const path =
    id && hash && expires && signature
      ? `${API_ENDPOINTS.auth.verifyEmail}/${encodeURIComponent(id)}/${encodeURIComponent(hash)}?${new URLSearchParams({ expires, signature })}`
      : null;
  const status = useVerifyEmail(path);

  if (status === "success") return <Navigate to="/auth/email-verified" replace />;

  const failed = status === "error";

  return (
    <AuthStatusCard
      tone={failed ? "error" : "info"}
      icon={failed ? <XCircle size={32} /> : <LoaderCircle size={32} className="animate-spin" />}
      title={failed ? t("verificationFailedTitle", "Verification Failed") : t("verifyEmailTitle", "Verify your email")}
      description={failed
        ? t("verifyErrorDesc", "We couldn't confirm your email address with this link.")
        : t("verifyingEmailDesc", "Please wait while we verify your email...")}
    >
      {failed && (
        <Link to={email ? "/auth/check-email" : "/auth/login"} state={{ email }} className={authButton}>
          {email ? t("resendVerificationEmail", "Resend verification email") : t("backToSignIn", "Back to Sign In")}
        </Link>
      )}
    </AuthStatusCard>
  );
}