import React from "react";
import { SidebarProvider, useSidebar } from "@/app/providers/SidebarContext";
import { Outlet } from "react-router";
import AppHeader from "../shell/AppHeader";
import AppSidebar from "../../shared/components/sidebar/AppSidebar";
import { useLang } from "@/shared/context/LanguageContext";
import { cn } from "@/lib/utils";

const LayoutContent: React.FC = () => {
  const { isExpanded, isHovered } = useSidebar();
  const { dir } = useLang();

  const isSidebarOpen = isExpanded || isHovered;

  const sidebarCurrentWidth = isSidebarOpen
    ? "var(--sidebar-width)"
    : "var(--sidebar-collapsed-width)";

  return (
    <div className="relative flex min-h-dvh w-full overflow-x-clip bg-[var(--color-background)]">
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
          <section className="mx-auto w-full max-w-(--container-2xl) p-4 md:p-6">
            <Outlet />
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