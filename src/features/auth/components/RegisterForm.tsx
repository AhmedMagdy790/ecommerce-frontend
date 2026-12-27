import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  User,
  Mail,
  Phone,
  LockKeyhole,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { useRegisterForm } from "../hooks/useRegisterForm";
import { useGoogleLogin } from "../hooks/useGoogleLogin";
import { GoogleLoginButton } from "./GoogleLoginButton";

interface RegisterFormProps {
  variant?: "page" | "modal";
}

export const RegisterForm = ({ variant = "page" }: RegisterFormProps) => {
  const isModal = variant === "modal";
  const { t } = useTranslation("auth");
  const { methods, onSubmit, isLoading, submitError } = useRegisterForm();
  const { handleGoogleCredential, googleError, isGoogleLoading } =
    useGoogleLogin();

  const {
    register,
    formState: { errors },
    watch,
  } = methods;

  const passwordValue = watch("password", "");
  const isAnyLoading = isLoading || isGoogleLoading;

  const hasMinLength = passwordValue.length >= 8;
  const hasMediumLength = passwordValue.length >= 6;
  const hasUpperAndNumber =
    /[A-Z]/.test(passwordValue) && /[0-9]/.test(passwordValue);

  return (
    <div className="w-full">
      {/* Header */}
      <div className={isModal ? "mb-5" : "mb-8"}>
        {!isModal && (
          <span className="mb-4 inline-flex rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
            {t("signUpLabel", "NEW ACCOUNT")}
          </span>
        )}

        <h1
          className={
            isModal
              ? "text-xl font-bold tracking-tight"
              : "text-3xl font-bold tracking-tight sm:text-4xl"
          }
        >
          {t("createAccount", "Create an Account")}
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-secondary">
          {t(
            "enterDetailsToGetStarted",
            "Please enter your details to get started"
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

        {/* Google Auth */}
        <GoogleLoginButton
          disabled={isAnyLoading}
          isSubmitting={isGoogleLoading}
          onCredentialSuccess={handleGoogleCredential}
        />

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs uppercase tracking-wider text-text-muted">
            {t("orContinueWith", "Or continue with")}
          </span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {/* Full Name */}
          <div>
            <label
              htmlFor="register-name"
              className="mb-2 block text-sm font-medium"
            >
              {t("fullName", "Full Name")}
            </label>
            <div className="relative">
              <User
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "register-name-error" : undefined}
                disabled={isAnyLoading}
                className={`w-full rounded-xl border border-input-border bg-input pe-4 ${
                  isModal ? "py-3" : "py-3.5"
                } ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60`}
                {...register("name")}
              />
            </div>
            {errors.name && (
              <p id="register-name-error" className="mt-2 text-xs text-error">
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="register-email"
              className="mb-2 block text-sm font-medium"
            >
              {t("emailAddress", "Email Address")}
            </label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
                disabled={isAnyLoading}
                className={`w-full rounded-xl border border-input-border bg-input pe-4 ${
                  isModal ? "py-3" : "py-3.5"
                } ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60`}
                {...register("email")}
              />
            </div>
            {errors.email && (
              <p id="register-email-error" className="mt-2 text-xs text-error">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="register-phone"
              className="mb-2 block text-sm font-medium"
            >
              {t("phone", "Phone Number")}
            </label>
            <div className="relative">
              <Phone
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="register-phone"
                type="tel"
                autoComplete="tel"
                placeholder="01234567890"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? "register-phone-error" : undefined
                }
                disabled={isAnyLoading}
                className={`w-full rounded-xl border border-input-border bg-input pe-4 ${
                  isModal ? "py-3" : "py-3.5"
                } ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60`}
                {...register("phone")}
              />
            </div>
            {errors.phone && (
              <p id="register-phone-error" className="mt-2 text-xs text-error">
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="register-password"
              className="mb-2 block text-sm font-medium"
            >
              {t("password", "Password")}
            </label>
            <div className="relative">
              <LockKeyhole
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "register-password-error" : undefined
                }
                disabled={isAnyLoading}
                className={`w-full rounded-xl border border-input-border bg-input pe-4 ${
                  isModal ? "py-3" : "py-3.5"
                } ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60`}
                {...register("password")}
              />
            </div>

            {passwordValue && (
              <div className="flex gap-1 pt-2" aria-hidden="true">
                <div
                  className={`h-1 flex-1 rounded-full transition-all ${
                    hasMediumLength ? "bg-[var(--color-warning)]" : "bg-border"
                  }`}
                />
                <div
                  className={`h-1 flex-1 rounded-full transition-all ${
                    hasMinLength ? "bg-[var(--color-success)]" : "bg-border"
                  }`}
                />
                <div
                  className={`h-1 flex-1 rounded-full transition-all ${
                    hasUpperAndNumber
                      ? "bg-[var(--color-success)]"
                      : "bg-border"
                  }`}
                />
              </div>
            )}

            {errors.password && (
              <p
                id="register-password-error"
                className="mt-2 text-xs text-error"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="register-confirm"
              className="mb-2 block text-sm font-medium"
            >
              {t("confirmPassword", "Confirm Password")}
            </label>
            <div className="relative">
              <LockKeyhole
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password_confirmed)}
                aria-describedby={
                  errors.password_confirmed
                    ? "register-confirm-error"
                    : undefined
                }
                disabled={isAnyLoading}
                className={`w-full rounded-xl border border-input-border bg-input pe-4 ${
                  isModal ? "py-3" : "py-3.5"
                } ps-11 text-sm outline-none transition placeholder:text-text-muted focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60`}
                {...register("password_confirmed")}
              />
            </div>
            {errors.password_confirmed && (
              <p
                id="register-confirm-error"
                className="mt-2 text-xs text-error"
              >
                {errors.password_confirmed.message}
              </p>
            )}
          </div>

          {/* Terms Notice */}
          <p className="text-center text-xs text-text-secondary">
            {t("termsNotice", "By signing up, you agree to our")}{" "}
            <Link
              to="/pages/terms-and-conditions"
              className="font-semibold text-primary hover:underline"
            >
              {t("termsOfService", "Terms of Service")}
            </Link>
          </p>

          {/* Submit */}
          <button
            type="submit"
            disabled={isAnyLoading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                <span>{t("creatingAccount", "Creating account...")}</span>
              </>
            ) : (
              <>
                <span>{t("signUp", "Sign Up")}</span>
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
            {t("alreadyHaveAccount", "Already have an account?")}{" "}
            <Link
              to="/auth/login"
              className="font-semibold text-primary hover:underline"
            >
              {t("signIn", "Sign In")}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};