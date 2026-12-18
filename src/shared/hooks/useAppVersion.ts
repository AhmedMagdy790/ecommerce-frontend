import { useEffect } from "react";
import { requestAppUpdate } from "@/shared/utils/appUpdateLock";

const CHECK_INTERVAL = 60_000;
const RELOAD_KEY = "app-version-reload";

interface VersionResponse {
  version: string;
}

export function useAppVersion() {
  useEffect(() => {
    if (import.meta.env.DEV) return;
    let isActive = true;
    let isChecking = false;
    let pendingVersion: string | null = null;

    const reloadForVersion = (version: string) => {
      if (!isActive) return;

      const reload = () => {
        if (!isActive) return;

        // لا نعيد التحميل والصفحة في الخلفية
        if (document.visibilityState !== "visible") {
          pendingVersion = version;
          return;
        }

        try {
          const previousAttempt = sessionStorage.getItem(RELOAD_KEY);

          // منع تكرار محاولة التحديث لنفس الإصدار
          if (previousAttempt === version) return;

          sessionStorage.setItem(RELOAD_KEY, version);
        } catch (error) {
          console.error("Could not access sessionStorage:", error);
          return;
        }

        window.location.reload();
      };

      requestAppUpdate(reload);
    };

    const checkVersion = async () => {
      if (!isActive || isChecking) return;

      isChecking = true;

      try {
        const response = await fetch(
          `/version.json?_=${Date.now()}`,
          {
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          }
        );

        if (!response.ok) return;

        const data = (await response.json()) as VersionResponse;

        if (
          typeof data.version !== "string" ||
          !data.version ||
          data.version === __APP_VERSION__
        ) {
          return;
        }

        pendingVersion = data.version;

        reloadForVersion(data.version);
      } catch (error) {
        console.error("Version check failed:", error);
      } finally {
        isChecking = false;
      }
    };

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        pendingVersion
      ) {
        reloadForVersion(pendingVersion);
      } else if (document.visibilityState === "visible") {
        void checkVersion();
      }
    };

    void checkVersion();

    const interval = window.setInterval(
      checkVersion,
      CHECK_INTERVAL
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      isActive = false;
      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);
}