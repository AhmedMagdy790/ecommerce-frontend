import { Navigate, Outlet } from "react-router-dom";

import { useCheckoutSelection } from "../hooks/useCheckoutSelection";
import { useCheckoutHydrated } from "../hooks/useCheckoutHydrated";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import Spinner from "@/shared/components/Spinner";

export function CheckoutGuard() {
  const { hasSelection } = useCheckoutSelection();
  const hydrated = useCheckoutHydrated();
  const isInitialized = useAuthStore((s) => s.isInitialized);

  if (!hydrated || !isInitialized) {
    return <Spinner />;
  }

  if (!hasSelection) {
    return <Navigate to="/cart" replace />;
  }

  return <Outlet />;
}