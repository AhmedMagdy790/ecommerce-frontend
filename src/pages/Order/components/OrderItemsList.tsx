import { useTranslation } from "react-i18next";
import { Package, ShoppingBag } from "lucide-react";
import type { OrderItem } from "@/features/order/model/types/order.types";

interface OrderItemsListProps {
  items: OrderItem[];
  itemsCount: number;
  formatPrice: (value: number) => string;
}

export function OrderItemsList({
  items,
  itemsCount,
  formatPrice,
}: OrderItemsListProps) {
  const { t } = useTranslation("order");

  return (
    <div className="rounded-panel border border-border bg-surface p-6 shadow-xs">
      <div className="mb-6 flex items-center gap-2 border-b border-border pb-4">
        <ShoppingBag size={20} className="text-primary" />
        <h2 className="text-xl font-bold text-text-primary">
          {t("details.items", "Order Items")} ({itemsCount})
        </h2>
      </div>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col items-start justify-between gap-4 rounded-card border border-border bg-surface-secondary p-4 transition-colors sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-card border border-border bg-surface">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name ?? ""}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Package size={28} className="text-text-muted" />
                )}
              </div>

              <div>
                <h3 className="text-base font-bold text-text-primary">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-text-secondary">
                  {t("details.quantity", "Quantity:")} {item.quantity}
                </p>
                {Number(item.weight) > 0 && (
                  <span className="mt-0.5 block text-xs font-medium text-text-secondary">
                    {t("details.weight", "Weight:")} {item.weight}{" "}
                    {t("details.weightUnit", "kg")}
                  </span>
                )}
              </div>
            </div>

            <div className="self-end text-base font-bold text-text-primary sm:self-center">
              {formatPrice(item.total)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}