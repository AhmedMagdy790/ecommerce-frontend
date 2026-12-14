import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { acquireAppUpdateLock } from "@/shared/utils/appUpdateLock";

export function CheckoutUpdateLock() {
  useEffect(() => {
    const releaseLock = acquireAppUpdateLock();

    return releaseLock;
  }, []);

  return <Outlet />;
}