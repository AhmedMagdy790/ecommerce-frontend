import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { CheckCircle2, ArrowRight } from "lucide-react";
import AuthStatusCard, { authButton } from "@/features/auth/components/AuthStatusCard";

export default function EmailVerifiedPage() {
  const { t } = useTranslation("auth");

  return (
    <AuthStatusCard
      tone="success"
      icon={<CheckCircle2 size={32} />}
      title={t("emailVerifiedTitle", "Email Verified")}
      description={t("emailVerifiedDesc", "Your email address has been verified successfully.")}
    >
      <Link to="/auth/login" className={authButton}>
        {t("continueToSignIn", "Continue to Sign In")}
        <ArrowRight size={18} className="rtl:rotate-180" />
      </Link>
    </AuthStatusCard>
  );
}