import { useTranslation } from "react-i18next";
import PaymentAttemptCard from "./PaymentAttemptCard";
import type { OrderPaymentAttempt } from "@/features/order/model/types/order.resource";

interface Props {
  attempts: OrderPaymentAttempt[];
  orderId?: number | string;
  whatsappNumber?: string | null;
}

export default function PaymentAttemptsList({
  attempts,
  orderId,
  whatsappNumber,
}: Props) {
  const { t } = useTranslation("profile");

  return (
    <section className="space-y-3">
      <h4 className="text-sm font-bold text-[var(--text-primary)]">
        {t("paymentAttempts.title")}
      </h4>

      {attempts.length === 0 ? (
        <div
          className="
            text-center py-8 px-4
            rounded-xl border border-dashed border-[var(--border)]
            text-xs text-[var(--text-muted)]
          "
        >
          {t("paymentAttempts.empty")}
        </div>
      ) : (
        <div className="space-y-3 max-h-[35vh] overflow-y-auto pe-1">
          {attempts.map((attempt, index) => (
            <PaymentAttemptCard
              key={attempt.id}
              attempt={attempt}
              isLatest={index === 0}
              orderId={orderId}
              whatsappNumber={whatsappNumber}
            />
          ))}
        </div>
      )}
    </section>
  );
}