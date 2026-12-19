import { Suspense, lazy } from "react";
import { useTranslation } from "react-i18next";

import { OrdersSkeleton } from "../components/OrdersSkeleton";
import { OrdersPageHeader } from "./OrdersPageHeader";

const OrdersSection = lazy(
  () => import("@/pages/Profile/components/OrdersSection"),
);

export default function MyOrdersPage() {
  const { t } = useTranslation("profile");

  const pageTitle = t("overview.orders.title", {
    defaultValue: "Your orders",
  });

  return (
    <main className="min-h-[80vh] py-6 sm:py-10">
      <div className="mx-auto w-full max-w-4xl">
        <OrdersPageHeader
          title={pageTitle}
          description={t("overview.orders.description", {
            defaultValue: "Track orders and review your purchase history.",
          })}
          breadcrumbLabel={t("overview.breadcrumbLabel", {
            defaultValue: "Breadcrumb",
          })}
          backLabel={t("overview.title", {
            defaultValue: "Your Account",
          })}
        />

        <section aria-label={pageTitle} className="min-w-0">
          <Suspense
            fallback={
              <OrdersSkeleton
                label={t("sections.orders.loading", {
                  defaultValue: "Loading orders...",
                })}
              />
            }
          >
            <OrdersSection />
          </Suspense>
        </section>
      </div>
    </main>
  );
}