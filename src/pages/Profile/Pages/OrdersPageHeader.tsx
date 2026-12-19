import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Package } from "lucide-react";

import { ROUTES } from "@/constants/navigation";
import { useLang } from "@/shared/context/LanguageContext";

interface OrdersPageHeaderProps {
  title: string;
  description: string;
  breadcrumbLabel: string;
  backLabel: string;
  backTo?: string;
}

export function OrdersPageHeader({
  title,
  description,
  breadcrumbLabel,
  backLabel,
  backTo = ROUTES.SETTINGS,
}: OrdersPageHeaderProps) {
  const { isRTL } = useLang();
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;

  return (
    <div className="mb-6 border-b border-border pb-6 sm:mb-8 sm:pb-7">
      <nav aria-label={breadcrumbLabel} className="mb-4">
        <Link
          to={backTo}
          className="
            group inline-flex items-center gap-1.5
            text-xs font-medium text-text-secondary
            transition-colors hover:text-text-primary
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-primary focus-visible:ring-offset-2
          "
        >
          <BackIcon
            className="size-3.5 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
            aria-hidden="true"
          />
          <span>{backLabel}</span>
        </Link>
      </nav>

      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <Package
              className="size-5 shrink-0 text-primary"
              strokeWidth={2}
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              {title}
            </h1>
          </div>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base">
            {description}
          </p>
        </div>
      </header>
    </div>
  );
}