import { type ReactNode } from "react";

import { ThemeProvider } from "./ThemeContext";
import { DirectionProvider } from "./DirectionProvider";
import { SettingsProvider } from "./SettingsProvider";
import QueryProvider from "./QueryProvider";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/shared/context/LanguageContext";
import { AuthProvider } from "@/app/providers/AuthProvider";
import ConfirmProvider from "@/shared/components/confirmModal/ConfirmModal";
import { NotificationProvider } from "@/app/providers/NotificationProvider";
import { RegionProvider } from "@/shared/context/RegionContext";
import { AuthBootstrap } from "@/app/bootstrap/AuthBootstrap";
import AppContentGate from "@/app/bootstrap/AppContentGate";
import { AppBootstrap } from "../bootstrap/AppBootstrap";
import CartSyncProvider from "./CartSyncProvider";

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <ThemeProvider>
      <DirectionProvider>
        <QueryProvider>
          <LanguageProvider>
            <RegionProvider>
            <SettingsProvider>
              <AppBootstrap>
                <HelmetProvider>
                  <AuthProvider>
                    <AuthBootstrap>
                      <CartSyncProvider>
                        <AppContentGate>
                          <NotificationProvider>
                            <ConfirmProvider>
                              {children}
                            </ConfirmProvider>
                          </NotificationProvider>
                        </AppContentGate>
                      </CartSyncProvider>
                    </AuthBootstrap>
                  </AuthProvider>
                </HelmetProvider>
              </AppBootstrap>
            </SettingsProvider>
            </RegionProvider>
          </LanguageProvider>
        </QueryProvider>
      </DirectionProvider>
    </ThemeProvider>
  );
}