import { Navigate, Outlet, useLocation } from "react-router";

export default function RequireVerificationEmail() {
  const { state } = useLocation();

  if (!state?.email) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}