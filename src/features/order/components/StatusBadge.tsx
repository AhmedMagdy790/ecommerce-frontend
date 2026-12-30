// features/order/components/StatusBadge.tsx

import { cn } from "@/lib/utils";
import type { OrderStatus } from "../model/types/order.types";

interface StatusBadgeProps {
  status: OrderStatus;
  label?: string;
  className?: string;
}

const FALLBACK_STYLE = "bg-slate-100 text-slate-700";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-cyan-100 text-cyan-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  refunded: "bg-orange-100 text-orange-700",
  returned: "bg-orange-100 text-orange-700",
};

export const StatusBadge = ({ status, label, className }: StatusBadgeProps) => {
  const normalized = String(status).trim().toLowerCase();
  const badgeStyle = STATUS_STYLES[normalized] ?? FALLBACK_STYLE;

  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider",
        badgeStyle,
        className
      )}
    >
      {label ?? status}
    </span>
  );
};