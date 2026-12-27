import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import PageMeta from "@/shared/components/PageMeta";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { hasRole } from "@/features/auth/utils/authHelpers";

interface LocationState {
  from?: { pathname?: string };
}

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isLoggingOut = useAuthStore((state) => state.isLoggingOut);

  useEffect(() => {
    if (!isInitialized || isLoggingOut || !isAuthenticated) return;

    const state = location.state as LocationState | null;
    const rawFrom = state?.from?.pathname;
    const safeFrom =
      rawFrom && rawFrom.startsWith("/") && !rawFrom.startsWith("//")
        ? rawFrom
        : undefined;

    const defaultRedirect = hasRole(user, "admin") ? "/admin" : "/";
    const targetPath = safeFrom || defaultRedirect;

    navigate(targetPath, { replace: true });
  }, [
    isInitialized,
    isLoggingOut,
    isAuthenticated,
    user,
    location.state,
    navigate,
  ]);

  return (
    <>
      <PageMeta title="Login" description="Login to your account" />
      <LoginForm />
    </>
  );
}