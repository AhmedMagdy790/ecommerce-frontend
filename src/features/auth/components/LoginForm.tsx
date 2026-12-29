import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, LockKeyhole, ArrowRight, LoaderCircle } from "lucide-react";
import { useLoginForm } from "../hooks/useLoginForm";
import { useGoogleLogin } from "../hooks/useGoogleLogin";
import { GoogleLoginButton } from "./GoogleLoginButton";
import { useAuthModalStore } from "../model/store/useAuthModalStore";

interface LoginFormProps {
  variant?: "page" | "modal";
  isOpening?: boolean;
}

export const LoginForm = ({
  variant = "page",
  isOpening = false,
}: LoginFormProps) => {
  const isModal = variant === "modal";
  const { t } = useTranslation("auth");
  const { t: tc } = useTranslation("common");

  const { methods, onSubmit, isLoading, submitError } = useLoginForm();
  const closeLoginModal = useAuthModalStore((state) => state.closeLoginModal);

  const {
    handleGoogleCredential,
    handleGoogleError,
    googleError,
    isGoogleLoading,
  } = useGoogleLogin(isModal ? closeLoginModal : undefined);

  const {
    register,
    formState: { errors },
  } = methods;

  const isAnyLoginLoading = isLoading || isGoogleLoading;
  const showOpenOverlay = isModal && isOpening;

  const overlay = showOpenOverlay ? (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle size={36} className="animate-spin text-primary" />
      <p className="text-sm font-semibold text-text-primary">
        {tc("loading", "Loading...")}
      </p>
    </div>
  ) : null;

  return (
    <>
      {overlay && createPortal(overlay, document.body)}

      <div className="w-full">
        {/* 1. Header Section */}
        <div className={isModal ? "mb-5" : "mb-8"}>
          {!isModal && (
            <span className="mb-4 inline-flex rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
              {t("signInLabel", "ACCOUNT ACCESS")}
            </span>
          )}

          <h1
            className={
              isModal
                ? "text-xl font-bold tracking-tight"
                : "text-3xl font-bold tracking-tight sm:text-4xl"
            }
          >
            {t("welcomeBack", "Welcome back")}
          </h1>

          <p className="mt-2 text-sm leading-6 text-text-secondary">
            {t(
              "enterCredentials",
              "Enter your credentials to sign in to your account."
            )}
          </p>
        </div>

        <div
          className={
            isModal
              ? "space-y-4"
              : "space-y-6 rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8"
          }
        >
          {/* Error Alerts */}
          {submitError && (
            <div
              role="alert"
              className="rounded-xl border border-error/20 bg-error-bg p-3 text-sm text-error"
            >
              {submitError}
            </div>
          )}

          {googleError && (
            <div
              role="alert"
              className="rounded-xl border border-error/20 bg-error-bg p-3 text-sm text-error"
            >
              {googleError}
            </div>
          )}

          {/* 2. Google Login */}
          <GoogleLoginButton
            disabled={isAnyLoginLoading || isOpening}
            isSubmitting={isGoogleLoading}
            onCredentialSuccess={handleGoogleCredential}
            onError={handleGoogleError}
          />

          {/* 3. Divider */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs uppercase tracking-wider text-text-muted">
              {t("orContinueWith", "Or continue with")}
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* 4. Credentials Form */}
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="mb-2 block text-sm font-medium"
              >
                {t("emailAddress", "Email address")}
              </label>

              <div className="relative">
                <Mail
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                />

                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                  disabled={isAnyLoginLoading}
                  className={`w-full rounded-xl border border-input-border bg-input pe-4 ${
                    isModal ? "py-3" : "py-3.5"
                  } ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60`}
                  {...register("email")}
                />
              </div>

              {errors.email && (
                <p id="login-email-error" className="mt-2 text-xs text-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="login-password" className="text-sm font-medium">
                  {t("password", "Password")}
                </label>

                <Link
                  to="/auth/forgot-password"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  {t("forgotPassword", "Forgot password?")}
                </Link>
              </div>

              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  size={18}
                  className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                />

                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                  disabled={isAnyLoginLoading}
                  className="w-full rounded-xl border border-input-border bg-input py-3.5 pe-4 ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
                  {...register("password")}
                />
              </div>

              {errors.password && (
                <p id="login-password-error" className="mt-2 text-xs text-error">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isAnyLoginLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  {t("signingIn", "Signing in...")}
                </>
              ) : (
                <>
                  {t("signIn", "Sign in")}
                  <ArrowRight
                    aria-hidden="true"
                    size={18}
                    className="rtl:rotate-180"
                  />
                </>
              )}
            </button>
          </form>

          {!isModal && (
            <p className="border-t border-border pt-2 text-center text-sm text-text-secondary">
              {t("noAccount", "Don't have an account?")}{" "}
              <Link
                to="/auth/register"
                className="font-semibold text-primary hover:underline"
              >
                {t("signUp", "Sign up")}
              </Link>
            </p>
          )}
        </div>
      </div>
    </>
  );
};