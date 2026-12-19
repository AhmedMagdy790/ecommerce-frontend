import { useTranslation } from "react-i18next";
import { StatusBadge } from "@/features/order/components/StatusBadge";
import type { MappedOrderViewModel } from "../utils/order.mapper";

interface OrderDetailsHeaderProps {
  order: MappedOrderViewModel;
}

export function OrderDetailsHeader({ order }: OrderDetailsHeaderProps) {
  const { t, i18n } = useTranslation("order");

  return (
    <div className="rounded-panel border border-border bg-surface p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            {t("details.title", "Order Details")}
          </h1>
          <p className="mt-2 font-mono text-sm font-bold text-text-primary">
            #{order.orderNumber}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            {order.createdAt
              ? new Date(order.createdAt).toLocaleString(i18n.language)
              : ""}
          </p>
        </div>

        <StatusBadge status={order.status} />
      </div>
    </div>
  );
}