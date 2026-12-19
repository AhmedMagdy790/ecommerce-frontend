import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { ROUTES } from "@/constants/navigation";

export function OrdersEmptyState() {
  const { t } = useTranslation("profile");

  return (
    <div className="rounded-panel border border-border bg-surface px-5 py-12 text-center sm:py-16">
      <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <ShoppingBag size={30} strokeWidth={1.7} />
      </div>

      <h3 className="text-lg font-bold text-text-primary">
        {t("sections.orders.empty_title", "لا توجد طلبات حتى الآن")}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-text-secondary">
        {t(
          "sections.orders.empty",
          "لم تقم بأي طلبات شراء بعد. استعرض المنتجات وابدأ تسوقك الآن.",
        )}
      </p>

      <Link
        to={ROUTES.SHOP || "/shop"}
        className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 py-3 text-sm font-semibold text-text-inverse transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span>{t("sections.orders.start_shopping", "تصفح المتجر")}</span>
        <ArrowRight size={17} className="rtl:rotate-180" />
      </Link>
    </div>
  );
}