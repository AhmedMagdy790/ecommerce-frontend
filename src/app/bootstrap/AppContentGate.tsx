import { useEffect, type ReactNode } from "react";

import FullScreenLoader from "@/shared/components/ui/loding/FullScreenLoader";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";

interface AppContentGateProps {
  children: ReactNode;
}

export default function AppContentGate({
  children,
}: AppContentGateProps) {
  const { isChangingTheme } = useTheme();
  const { isChangingLanguage } = useLanguage();

  const isLoading = isChangingLanguage || isChangingTheme;

  useEffect(() => {
    if (!isLoading) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isLoading]);

  if (isChangingLanguage) {
    return <FullScreenLoader message="جاري تغيير اللغة..." />;
  }

  if (isChangingTheme) {
    return <FullScreenLoader message="جاري تغيير المظهر..." />;
  }

  return <>{children}</>;
}