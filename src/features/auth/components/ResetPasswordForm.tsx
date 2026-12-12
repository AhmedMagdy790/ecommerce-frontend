import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    LockKeyhole,
    LoaderCircle,
    CheckCircle2,
    ArrowLeft,
} from "lucide-react";

import { useResetPasswordForm } from "../hooks/useResetPasswordForm.tsx";

interface ResetPasswordFormProps {
    token: string;
    email: string;
}

export const ResetPasswordForm = ({
    token,
    email,
}: ResetPasswordFormProps) => {
    const { t } = useTranslation("auth");

    const {
        methods,
        onSubmit,
        isLoading,
        isSuccess,
        submitError,
    } = useResetPasswordForm({ token, email });

    const {
        register,
        formState: { errors },
    } = methods;

    const invalidLink = !token || !email;

    if (invalidLink) {
        return (
            <div className="w-full rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8">
                <h1 className="text-2xl font-bold">
                    {t("invalidResetLink", "Invalid Reset Link")}
                </h1>

                <p className="mt-3 text-sm text-text-secondary">
                    {t(
                        "invalidResetLinkDescription",
                        "This password reset link is invalid or incomplete. Please request a new one."
                    )}
                </p>

                <Link
                    to="/auth/forgot-password"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                    {t("requestNewLink", "Request a New Link")}
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="mb-8">
                <span className="mb-4 inline-flex rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary">
                    {t("newPasswordLabel", "PASSWORD RECOVERY")}
                </span>

                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    {t("newPasswordTitle", "Create New Password")}
                </h1>

                <p className="mt-3 text-sm leading-6 text-text-secondary">
                    {t(
                        "newPasswordSubtitle",
                        "Enter your new password below to regain access to your account."
                    )}
                </p>
            </div>

            <div className="space-y-6 rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8">
                {submitError && (
                    <div
                        role="alert"
                        className="rounded-xl border border-error/20 bg-error-bg p-3 text-sm text-error"
                    >
                        {submitError}
                    </div>
                )}

                {isSuccess ? (
                    <div className="space-y-5">
                        <div
                            role="status"
                            className="flex items-center gap-2 rounded-xl border border-success/20 bg-success-bg p-3 text-sm text-success"
                        >
                            <CheckCircle2 size={18} />
                            <span>
                                {t(
                                    "passwordResetSuccess",
                                    "Your password has been changed successfully."
                                )}
                            </span>
                        </div>

                        <Link
                            to="/auth/login"
                            className="flex w-full items-center justify-center rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text transition hover:bg-button-bg-hover"
                        >
                            {t("backToLogin", "Back to Login")}
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={onSubmit} noValidate className="space-y-5">
                        <div>
                            <label
                                htmlFor="new-password"
                                className="mb-2 block text-sm font-medium"
                            >
                                {t("newPassword", "New Password")}
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                                />

                                <input
                                    id="new-password"
                                    type="password"
                                    autoComplete="new-password"
                                    disabled={isLoading}
                                    aria-invalid={Boolean(errors.password)}
                                    className="w-full rounded-xl border border-input-border bg-input py-3.5 pe-4 ps-11 text-sm outline-none transition focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:opacity-60"
                                    {...register("password")}
                                />
                            </div>

                            {errors.password && (
                                <p className="mt-2 text-xs text-error">
                                    {errors.password.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="password-confirmation"
                                className="mb-2 block text-sm font-medium"
                            >
                                {t("confirmPassword", "Confirm Password")}
                            </label>

                            <div className="relative">
                                <LockKeyhole
                                    size={18}
                                    aria-hidden="true"
                                    className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-text-muted"
                                />

                                <input
                                    id="password-confirmation"
                                    type="password"
                                    autoComplete="new-password"
                                    disabled={isLoading}
                                    aria-invalid={Boolean(errors.password_confirmation)}
                                    className="w-full rounded-xl border border-input-border bg-input py-3.5 pe-4 ps-11 text-sm outline-none transition focus:border-input-focus focus:ring-4 focus:ring-primary/10 disabled:opacity-60"
                                    {...register("password_confirmation")}
                                />
                            </div>

                            {errors.password_confirmation && (
                                <p className="mt-2 text-xs text-error">
                                    {errors.password_confirmation.message}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-button-bg px-4 py-3.5 text-sm font-semibold text-button-text shadow-md transition hover:bg-button-bg-hover disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isLoading ? (
                                <>
                                    <LoaderCircle size={18} className="animate-spin" />
                                    <span>{t("resetting", "Resetting...")}</span>
                                </>
                            ) : (
                                <span>{t("resetPassword", "Reset Password")}</span>
                            )}
                        </button>
                    </form>
                )}

                {!isSuccess && (
                    <div className="border-t border-border pt-5 text-center">
                        <Link
                            to="/auth/login"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                        >
                            <ArrowLeft size={16} className="rtl:rotate-180" />
                            <span>{t("backToLogin", "Back to Login")}</span>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};