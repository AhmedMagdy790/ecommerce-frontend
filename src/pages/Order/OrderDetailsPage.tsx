// pages/Order/OrderDetailsPage.tsx

import { useParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertCircle, ArrowLeft, ArrowRight } from "lucide-react";

import { useOrderById } from "@/features/order/hook/useOrderById";
import { OrderSkeleton } from "@/features/order/components/OrderSkeleton";
import { Container } from "@/shared/components/layout/Container";
import { useLang } from "@/shared/context/LanguageContext";
import { formatCurrency } from "@/lib/format";
import { mapOrderToViewModel } from "./utils/order.mapper";
import { OrderDetailsHeader } from "./components/OrderDetailsHeader";
import { OrderItemsList } from "./components/OrderItemsList";
import { OrderShippingCustomerGrid } from "./components/OrderShippingCustomerGrid";
import { OrderInvoiceSidebar } from "./components/OrderInvoiceSidebar";

export default function OrderDetailsPage() {
  const { t } = useTranslation("order");
  const { isRTL } = useLang();
  const { id } = useParams<{ id: string }>();

  const isValidId = Boolean(id && id.trim() !== "");
  const { order: rawOrder, isLoading, error } = useOrderById(
    isValidId ? id : undefined
  );

  if (isLoading) {
    return <OrderSkeleton />;
  }

  if (!isValidId || error || !rawOrder) {
    return (
      <main
        dir={isRTL ? "rtl" : "ltr"}
        className="flex min-h-[70vh] items-center justify-center bg-background py-10"
      >
        <Container size="sm">
          <div className="w-full rounded-panel border border-border bg-surface p-8 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-400">
              <AlertCircle size={32} />
            </div>
            <h1 className="text-2xl font-bold text-text-primary">
              {t("details.notFound", "Order Not Found")}
            </h1>
            <p className="mt-2 text-sm text-text-secondary">
              {t(
                "details.notFoundDesc",
                "Sorry, we could not find details for this order."
              )}
            </p>
            <Link
              to="/orders"
              className="mt-6 inline-flex items-center gap-2 rounded-card bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
              <span>{t("back", "Back to Orders")}</span>
            </Link>
          </div>
        </Container>
      </main>
    );
  }

  const order = mapOrderToViewModel(rawOrder);
  const formatPrice = (value: number) => formatCurrency(value, order.currency);

  return (
    <main
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-[85vh] bg-background py-8 text-text-primary transition-colors duration-[var(--duration-normal)]"
    >
      <Container size="2xl">
        <Link
          to="/orders"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:opacity-80"
        >
          {isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
          <span>{t("back", "Back to Orders")}</span>
        </Link>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <section className="space-y-6">
            <OrderDetailsHeader order={order} />
            <OrderItemsList
              items={order.items}
              itemsCount={order.itemsCount}
              formatPrice={formatPrice}
            />
            <OrderShippingCustomerGrid order={order} />
          </section>

          <OrderInvoiceSidebar order={order} formatPrice={formatPrice} />
        </div>
      </Container>
    </main>
  );
}