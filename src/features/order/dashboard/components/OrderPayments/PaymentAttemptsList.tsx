import { useTranslation } from "react-i18next";
import PaymentAttemptCard from "./PaymentAttemptCard";
import type { PaymentAttempt } from "./types";

interface Props {
  attempts: PaymentAttempt[];
}

export default function PaymentAttemptsList({ attempts }: Props) {
  const { t } = useTranslation("profile");

  return (
    <section className="space-y-3">
      <h4 className="text-sm font-bold text-[var(--text-primary)]">
        {t("paymentAttempts.title")}
      </h4>

      {attempts.length === 0 ? (
        <div className="
          text-center py-8 px-4
          rounded-xl border border-dashed border-[var(--border)]
          text-xs text-[var(--text-muted)]
        ">
          {t("paymentAttempts.empty")}
        </div>
      ) : (
        <div className="space-y-3 max-h-[35vh] overflow-y-auto pe-1">
          {attempts.map((attempt) => (
            <PaymentAttemptCard
              key={attempt.id}
              attempt={attempt}
            />
          ))}
        </div>
      )}
    </section>
  );
}