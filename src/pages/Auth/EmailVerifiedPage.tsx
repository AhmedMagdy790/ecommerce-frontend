import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";


export default function EmailVerifiedPage() {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const fetchUser = useAuthStore((state) => state.fetchUser);

  const email = searchParams.get("email");
  const redirectTo = searchParams.get("redirect") || (isAuthenticated ? "/" : "/auth/login");

  const [secondsLeft, setSecondsLeft] = useState(5);

  // Sync user state if already authenticated so email_verified_at is fresh
  useEffect(() => {
    if (!isAuthenticated) return;

    void fetchUser().catch(() => {
      // Ignore background sync errors here
    });
  }, [isAuthenticated, fetchUser]);

  // Optional auto-redirect countdown
  useEffect(() => {
    if (secondsLeft <= 0) {
      navigate(redirectTo, { replace: true });
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [secondsLeft, navigate, redirectTo]);

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
          <Sparkles aria-hidden="true" size={14} />
          {t("emailVerifiedBadge", "ACCOUNT VERIFIED")}
        </span>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {t("emailVerifiedTitle", "Email Verified")}
        </h1>

        <p className="mt-3 text-sm leading-6 text-text-secondary">
          {email
            ? t(
                "emailVerifiedForAddress",
                `Your email address (${email}) has been verified. Your account is now ready to use.`
              )
            : t(
                "emailVerifiedDesc",
                "Your email address has been verified successfully. You can now continue to your account."
              )}
        </p>
      </div>

      {/* Card */}
      <div className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8">
        <div className="flex justify-center py-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-success)]/10 text-[var(--color-success)]">
            <CheckCircle2 size={36} />
          </div>
        </div>

        <div
          role="status"
          className="rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success)]/10 p-3.5 text-center text-sm text-[var(--color-success)]"
        >
          {t(
            "emailVerifiedRedirectNotice",
            `Redirecting automatically in ${secondsLeft}s...`
          )}
        </div>

        <Link
          to={redirectTo}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99]"
        >
          <span>
            {isAuthenticated
              ? t("goToDashboard", "Go to App")
              : t("continueToSignIn", "Continue to Sign In")}
          </span>
          <ArrowRight
            aria-hidden="true"
            size={18}
            className="rtl:rotate-180"
          />
        </Link>
      </div>
    </div>
  );
};