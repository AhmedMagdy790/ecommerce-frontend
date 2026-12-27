import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  MailCheck,
  LoaderCircle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { useVerifyEmail } from "@/features/auth/hooks/useVerifyEmail";


export default function VerifyEmailPage() {
  const { t } = useTranslation("auth");
  const [searchParams] = useSearchParams();

  const verifyUrl = searchParams.get("url");
  const email = searchParams.get("email");

  const {
    status,
    errorMessage,
    isResending,
    resendCooldown,
    resendSuccess,
    resendVerification,
  } = useVerifyEmail({ verifyUrl, email });

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <span className="mb-4 inline-flex rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
          {t("emailVerificationLabel", "EMAIL VERIFICATION")}
        </span>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {status === "success"
            ? t("emailVerifiedTitle", "Email Verified")
            : status === "error"
            ? t("verificationFailedTitle", "Verification Failed")
            : t("verifyEmailTitle", "Verify your email")}
        </h1>

        <p className="mt-3 text-sm leading-6 text-text-secondary">
          {status === "verifying" &&
            t("verifyingEmailDesc", "Please wait while we verify your email...")}
          {status === "success" &&
            t(
              "emailVerifiedDesc",
              "Your email address has been verified successfully. You can now access your account."
            )}
          {status === "error" &&
            t(
              "verifyErrorDesc",
              "We couldn't confirm your email address with this link."
            )}
          {status === "idle" &&
            (email
              ? t(
                  "verifySentToEmail",
                  `We sent a verification link to ${email}. Please check your inbox.`
                )
              : t(
                  "verifyCheckInbox",
                  "We sent a verification link to your email address. Please check your inbox and spam folder."
                ))}
        </p>
      </div>

      {/* Card */}
      <div className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8">
        {/* Status Icon */}
        <div className="flex justify-center py-2">
          {status === "verifying" && (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <LoaderCircle size={32} className="animate-spin" />
            </div>
          )}

          {status === "success" && (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-success)]/10 text-[var(--color-success)]">
              <CheckCircle2 size={32} />
            </div>
          )}

          {status === "error" && (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-error-bg text-error">
              <XCircle size={32} />
            </div>
          )}

          {status === "idle" && (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <MailCheck size={32} />
            </div>
          )}
        </div>

        {/* Alerts */}
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-error/20 bg-error-bg p-3 text-sm text-error"
          >
            {errorMessage}
          </div>
        )}

        {resendSuccess && (
          <div
            role="status"
            className="rounded-xl border border-[var(--color-success)]/20 bg-[var(--color-success)]/10 p-3 text-sm text-[var(--color-success)]"
          >
            {t(
              "verificationResent",
              "A new verification link has been sent to your email."
            )}
          </div>
        )}

        {/* Primary Action */}
        {status === "success" ? (
          <Link
            to="/auth/login"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99]"
          >
            <span>{t("continueToSignIn", "Continue to Sign In")}</span>
            <ArrowRight
              aria-hidden="true"
              size={18}
              className="rtl:rotate-180"
            />
          </Link>
        ) : (
          <button
            type="button"
            onClick={resendVerification}
            disabled={isResending || resendCooldown > 0 || status === "verifying"}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResending ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                <span>{t("resending", "Sending...")}</span>
              </>
            ) : resendCooldown > 0 ? (
              <span>
                {t("resendInSeconds", {
                  defaultValue: `Resend link in ${resendCooldown}s`,
                  seconds: resendCooldown,
                })}
              </span>
            ) : (
              <>
                <RefreshCw aria-hidden="true" size={18} />
                <span>
                  {t("resendVerificationEmail", "Resend verification email")}
                </span>
              </>
            )}
          </button>
        )}

        {/* Footer */}
        <p className="border-t border-border pt-4 text-center text-sm text-text-secondary">
          <Link
            to="/auth/login"
            className="font-semibold text-primary hover:underline"
          >
            {t("backToSignIn", "Back to Sign In")}
          </Link>
        </p>
      </div>
    </div>
  );
};