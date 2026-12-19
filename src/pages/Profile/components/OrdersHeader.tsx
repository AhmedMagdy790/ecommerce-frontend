import { Package } from "lucide-react";
import { useTranslation } from "react-i18next";

export function OrdersHeader({ count }: { count: number }) {
  const { t } = useTranslation("profile");

  return (
    <header className="mb-6 rounded-panel border border-border bg-surface/80 p-4 shadow-2xs sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/15 to-primary/5 text-primary">
            <Package size={22} strokeWidth={1.9} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold tracking-tight text-text-primary sm:text-xl">
              {t("sections.orders.title")}
            </h2>

            <p className="mt-1 text-xs leading-5 text-text-secondary sm:text-sm sm:leading-6">
              {t("sections.orders.description")}
            </p>
          </div>
        </div>

        <div
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface-secondary px-3.5 py-1.5 text-xs font-semibold text-text-secondary"
          aria-label={`${t("sections.orders.title")}: ${count}`}
        >
          <span className="size-1.5 rounded-full bg-primary" />
          <span className="tabular-nums text-text-primary">{count}</span>
        </div>
      </div>
    </header>
  );
}