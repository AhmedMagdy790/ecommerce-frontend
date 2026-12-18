import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Mail, LockKeyhole, ArrowRight, LoaderCircle } from "lucide-react";
import { useLoginForm } from "../hooks/useLoginForm";
import { useGoogleLogin } from "../hooks/useGoogleLogin";
import { GoogleLoginButton } from "./GoogleLoginButton";

interface LoginFormProps {
  variant?: "page" | "modal";
  isOpening?: boolean;
}

export const LoginForm = ({ variant = "page", isOpening = false }: LoginFormProps) => {
  const isModal = variant === "modal";
  const { t } = useTranslation("auth");
  const { t: tc } = useTranslation("common");

  const { methods, onSubmit, isLoading, submitError } = useLoginForm();
  const { handleGoogleCredential, googleError, isGoogleLoading } = useGoogleLogin();

  const {
    register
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
      <p className="text-sm font-semibold">{tc("loading", "Loading...")}</p>
    </div>
  ) : null;

  return (
    <>
      {overlay && createPortal(overlay, document.body)}

      <div className="w-full space-y-5">
        <div>
          <h1 className={isModal ? "text-xl font-bold" : "text-3xl font-bold"}>
            {t("welcomeBack", "Welcome back")}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {t("enterCredentials", "Enter your credentials to sign in to your account.")}
          </p>
        </div>

        {(submitError || googleError) && (
          <div role="alert" className="rounded-xl border border-error/20 bg-error-bg p-3 text-sm text-error">
            {submitError || googleError}
          </div>
        )}

        <GoogleLoginButton
          disabled={isAnyLoginLoading || isOpening}
          isSubmitting={isGoogleLoading}
          onTokenSuccess={handleGoogleCredential}
        />

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="relative">
            <Mail size={18} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="email"
              placeholder="name@example.com"
              disabled={isAnyLoginLoading}
              className="w-full rounded-xl border border-input-border bg-input py-3 ps-11 pe-4 text-sm"
              {...register("email")}
            />
          </div>

          <div className="relative">
            <LockKeyhole size={18} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="password"
              placeholder="••••••••"
              disabled={isAnyLoginLoading}
              className="w-full rounded-xl border border-input-border bg-input py-3 ps-11 pe-4 text-sm"
              {...register("password")}
            />
          </div>

          <button
            type="submit"
            disabled={isAnyLoginLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg py-3.5 text-sm font-semibold text-button-text disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                {t("signingIn", "Signing in...")}
              </>
            ) : (
              <>
                {t("signIn", "Sign in")}
                <ArrowRight size={18} className="rtl:rotate-180" />
              </>
            )}
          </button>
        </form>

        {!isModal && (
          <p className="text-center text-sm text-text-secondary">
            <Link to="/auth/register" className="font-semibold text-primary hover:underline">
              {t("signUp", "Sign up")}
            </Link>
          </p>
        )}
      </div>
    </>
  );
};