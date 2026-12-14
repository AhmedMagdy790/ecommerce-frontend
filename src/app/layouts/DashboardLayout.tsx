import React, { Suspense } from "react";
import { SidebarProvider, useSidebar } from "@/app/providers/SidebarContext";
import { Outlet, useNavigation } from "react-router-dom";
import AppHeader from "../shell/AppHeader";
import AppSidebar from "../../shared/components/sidebar/AppSidebar";
import { useLang } from "@/shared/context/LanguageContext";
import { cn } from "@/lib/utils";

const RouteLoader: React.FC = () => (
  <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-sm text-[var(--text-secondary)]">
    جاري تحميل الصفحة...
  </div>
);

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered } = useSidebar();
  const { dir } = useLang();
  const navigation = useNavigation();

  const isSidebarOpen = isExpanded || isHovered;
  const isNavigating = navigation.state === "loading";

  const sidebarCurrentWidth = isSidebarOpen
    ? "var(--sidebar-width)"
    : "var(--sidebar-collapsed-width)";

  return (
    <div className="relative flex min-h-dvh w-full overflow-x-clip bg-[var(--background)] text-[var(--text-primary)]">
      <AppSidebar />

      <div
        className={cn(
          "flex min-w-0 w-full flex-col transition-all duration-300 ease-in-out",
          dir === "rtl"
            ? "md:mr-[var(--current-sidebar-width)] md:w-[calc(100%-var(--current-sidebar-width))]"
            : "md:ml-[var(--current-sidebar-width)] md:w-[calc(100%-var(--current-sidebar-width))]"
        )}
        style={{
          "--current-sidebar-width": sidebarCurrentWidth,
        } as React.CSSProperties}
      >
        <AppHeader />

        <main className="flex flex-1 flex-col">
          <section className="mx-auto w-full max-w-(--container-2xl) flex-1 p-4 md:p-6">
            {isNavigating ? (
              <RouteLoader />
            ) : (
              <Suspense fallback={<RouteLoader />}>
                <Outlet />
              </Suspense>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

const DashboardLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default DashboardLayout;