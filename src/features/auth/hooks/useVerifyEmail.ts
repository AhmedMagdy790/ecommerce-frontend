import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/features/auth/model/store/useAuthStore";

export function useVerifyEmail(path: string | null) {
  const verifyEmail = useAuthStore((s) => s.verifyEmail);
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const request = useRef<Promise<void> | null>(null);

  useEffect(() => {
    if (!path) return;
    request.current ??= verifyEmail(path);
    request.current.then(
      () => setStatus("success"),
      () => setStatus("error")
    );
  }, [path, verifyEmail]);

  return path ? status : "error";
}