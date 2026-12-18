
import { Outlet } from "react-router-dom";
import { useLang } from "@/shared/context/LanguageContext";

import Topbar from "../shell/Topbar";
import Navbar from "../shell/Navbar";
import Footer from "../shell/Footer";
import { Container } from "@/shared/components/layout/Container";
import LoginRequiredModal from "@/features/auth/components/LoginRequiredModal";
import ScrollToTop from "@/shared/components/layout/ScrollToTop";
import CartSyncProvider from "../providers/CartSyncProvider";


export default function UserLayout() {
  const { isRTL } = useLang();

  return (
    <CartSyncProvider>
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className="flex min-h-screen flex-col bg-background text-text-primary transition-colors duration-200"
      >
        <ScrollToTop />
        <header className="sticky top-0 z-[var(--z-header)] w-full border-b border-header-border bg-header/90 shadow-xs backdrop-blur-xl">
          <Topbar />
          <Navbar />
        </header>

        <main className="w-full min-w-0 flex-1 overflow-x-clip py-8 sm:py-10">
          <Container size="lg">
            <Outlet />
          </Container>
        </main>

        <Footer />
        <LoginRequiredModal />
      </div>
    </CartSyncProvider>
  );
}
