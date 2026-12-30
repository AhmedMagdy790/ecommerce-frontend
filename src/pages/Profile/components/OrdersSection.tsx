import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertCircle } from "lucide-react";

import { useOrders } from "../../../features/order/hook/useOrders";
import { mapOrdersList } from "@/features/order/dashboard/mappers/mapOrderData";
import type { Order } from "@/features/order/model/types/order.types";
import { OrderPaymentsModal } from "@/features/order/dashboard/components/OrderPayments/OrderPaymentsModal";
import { OrdersSkeleton } from "./OrdersSkeleton";
import { OrdersEmptyState } from "./OrdersEmptyState";
import { OrdersHeader } from "./OrdersHeader";
import { OrderCard } from "./OrderCard";


export default function OrdersSection() {
  const { t } = useTranslation("profile");
  const { orders: rawOrders, isLoading, isError } = useOrders();

  const [selectedOrder, setSelectedOrder] = useState<Order<string> | null>(null);

  const orders = useMemo(() => mapOrdersList(rawOrders), [rawOrders]);

  console.log("orders", orders)

  if (isLoading) {
    return <OrdersSkeleton label={t("sections.orders.loading")} />;
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-panel border border-rose-200 bg-rose-50/60 px-5 py-10 text-center"
      >
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-sm">
          <AlertCircle size={24} />
        </div>

        <h3 className="font-semibold text-text-primary">
          {t("sections.orders.error", "حدث خطأ أثناء تحميل الطلبات.")}
        </h3>
      </div>
    );
  }

  if (!orders.length) {
    return <OrdersEmptyState />;
  }

  return (
    <>
      <OrdersHeader count={orders.length} />

      <div className="space-y-4 sm:space-y-5">
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onManagePayment={setSelectedOrder}
          />
        ))}
      </div>

      {selectedOrder && (
        <OrderPaymentsModal
          isOpen
          onClose={() => setSelectedOrder(null)}
          orderId={selectedOrder.id}
          orderNumber={selectedOrder.order_number}
          paymentStatus={selectedOrder.payment?.status}
          attempts={selectedOrder.payment?.attempts ?? []}
        />
      )}
    </>
  );
}