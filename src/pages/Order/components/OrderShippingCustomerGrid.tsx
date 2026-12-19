import { useTranslation } from "react-i18next";
import { Mail, MapPin, Phone, Truck, User } from "lucide-react";
import type { MappedOrderViewModel } from "../utils/order.mapper";

interface OrderShippingCustomerGridProps {
  order: MappedOrderViewModel;
}

interface InfoRowProps {
  icon: React.ReactNode;
  value: string;
  className?: string;
  dir?: "ltr" | "rtl";
}

function InfoRow({ icon, value, className = "", dir }: InfoRowProps) {
  return (
    <div className="flex items-center gap-2" dir={dir}>
      <span className="text-text-muted">{icon}</span>
      <span className={className}>{value}</span>
    </div>
  );
}

export function OrderShippingCustomerGrid({
  order,
}: OrderShippingCustomerGridProps) {
  const { t } = useTranslation("order");

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Shipping Address */}
      <div className="flex flex-col justify-between rounded-panel border border-border bg-surface p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2 text-primary">
          <MapPin size={20} />
          <h2 className="text-lg font-bold text-text-primary">
            {t("details.shipping", "Shipping Information")}
          </h2>
        </div>

        <div className="space-y-2 text-sm leading-relaxed text-text-secondary">
          <p className="font-bold text-text-primary">{order.customerName}</p>
          <p>{order.shippingAddress}</p>
          {order.cityName && (
            <p>
              {t("details.city", "City:")} {order.cityName}
            </p>
          )}
          {order.courierName && (
            <div className="mt-2 flex items-center gap-2 border-t border-border pt-2 text-xs">
              <Truck size={14} className="text-primary" />
              <span>
                {t("details.courier", "Courier:")}{" "}
                <strong className="text-text-primary">{order.courierName}</strong>
              </span>
            </div>
          )}
          {order.trackingNumber && (
            <p className="mt-1 font-mono text-xs text-text-primary">
              {t("details.trackingNumber", "Tracking Number:")}{" "}
              {order.trackingNumber}
            </p>
          )}
        </div>
      </div>

      {/* Customer Data */}
      <div className="flex flex-col justify-between rounded-panel border border-border bg-surface p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2 text-primary">
          <User size={20} />
          <h2 className="text-lg font-bold text-text-primary">
            {t("details.customer", "Customer Data")}
          </h2>
        </div>

        <div className="space-y-3 text-sm text-text-secondary">
          <InfoRow
            icon={<User size={16} />}
            value={order.customerName}
            className="font-semibold text-text-primary"
          />
          <InfoRow
            icon={<Phone size={16} />}
            value={order.customerPhone}
            className="text-text-primary"
            dir="ltr"
          />
          {order.customerEmail && (
            <InfoRow
              icon={<Mail size={16} />}
              value={order.customerEmail}
              className="text-text-primary"
            />
          )}
        </div>
      </div>
    </div>
  );
}