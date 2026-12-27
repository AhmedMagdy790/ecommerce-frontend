import { lazy } from "react";
import type { RouteObject } from "react-router";

import AuthLayout from "@/app/layouts/AuthLayout";
import AuthErrorBoundary from "@/app/layouts/AuthErrorBoundary";

const LoginPage = lazy(() => import("@/pages/Auth/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/Auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("@/pages/Auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/pages/Auth/ResetPasswordPage"));
const VerifyEmailPage = lazy(() => import("@/pages/Auth/VerifyEmailPage"));
const EmailVerifiedPage = lazy(() => import("@/pages/Auth/EmailVerifiedPage"));

export const authRoutes: RouteObject = {
  path: "/auth",
  Component: AuthLayout,
  ErrorBoundary: AuthErrorBoundary,
  children: [
    { path: "login", Component: LoginPage },
    { path: "register", Component: RegisterPage },
    { path: "verify-email", Component: VerifyEmailPage },
    { path: "email-verified", Component: EmailVerifiedPage },
    { path: "forgot-password", Component: ForgotPasswordPage },
    { path: "reset-password", Component: ResetPasswordPage },
  ],
};