// src/features/order/components/OrderStats.tsx
import React from "react";
import { useTranslation } from "react-i18next";
import {
  Clock,
  RefreshCw,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import type { OrderStatsData, OrderStatus } from "../../model/types/order.types";

interface OrderStatsProps {
  stats: OrderStatsData | null;
  selectedStatus?: OrderStatus | "" | "trashed";
  onSelectStatus?: (status: OrderStatus | "" | "trashed") => void;
}

export const OrderStats: React.FC<OrderStatsProps> = ({
  stats,
  selectedStatus,
  onSelectStatus,
}) => {
  const { t } = useTranslation();

  const statItems = [
    {
      key: "" as const,
      label: t("order.stats.total", "Total Orders"),
      value: stats?.total,
      icon: ShoppingBag,
    },
    {
      key: "pending" as OrderStatus,
      label: t("order.stats.pending", "Pending"),
      value: stats?.pending,
      icon: Clock,
    },
    {
      key: "processing" as OrderStatus,
      label: t("order.stats.processing", "Processing"),
      value: stats?.processing,
      icon: RefreshCw,
    },
    {
      key: "shipped" as OrderStatus,
      label: t("order.stats.shipped", "Shipped"),
      value: stats?.shipped,
      icon: Truck,
    },
    {
      key: "completed" as OrderStatus,
      label: t("order.stats.completed", "Completed"),
      value: stats?.completed,
      icon: CheckCircle2,
    },
    {
      key: "cancelled" as OrderStatus,
      label: t("order.stats.cancelled", "Cancelled"),
      value: stats?.cancelled,
      icon: XCircle,
    },
    {
      key: "returned" as OrderStatus,
      label: t("order.stats.returned", "Returned"),
      value: stats?.returned,
      icon: RotateCcw,
    },
    ...(stats?.trashed !== undefined
      ? [
          {
            key: "trashed" as const,
            label: t("order.stats.trashed", "Trash"),
            value: stats?.trashed,
            icon: Trash2,
          },
        ]
      : []),
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-2 sm:gap-3 mb-6">
      {statItems.map((item) => {
        const Icon = item.icon;
        const isSelected = selectedStatus === item.key;

        return (
          <button
            key={item.key || "total"}
            type="button"
            onClick={() => onSelectStatus?.(item.key)}
            aria-pressed={isSelected}
            className={`
              text-start rounded-xl p-2.5 sm:p-3.5 border transition-all duration-200
              flex flex-col justify-between gap-1.5 sm:gap-2
              ${
                isSelected
                  ? "ring-2 ring-[var(--brand-primary)] border-[var(--brand-primary)] shadow-sm bg-[var(--brand-primary-soft)]"
                  : "bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[var(--brand-primary)]/50"
              }
            `}
          >
            <div className="flex items-center justify-between gap-1.5 w-full">
              <span className="text-[11px] sm:text-xs font-medium text-[var(--text-muted)] truncate">
                {item.label}
              </span>
              <div
                className={`p-1 sm:p-1.5 rounded-lg border shrink-0 transition-colors ${
                  isSelected
                    ? "bg-[var(--brand-primary)] text-[var(--text-inverse)] border-[var(--brand-primary)]"
                    : "bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] border-[var(--border)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>

            <div className="flex items-baseline justify-between w-full">
              <span className="text-base sm:text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {item.value?.toLocaleString() ?? 0}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};