import React from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw } from "lucide-react";

interface Props {
  totalRecords?: number;
  pageSize: number;
  pageSizeOptions?: number[];
  refreshDisabled?: boolean;
  onPageSizeChange: (size: number) => void;
  onRefresh?: () => void;
  loading?: boolean;
}

export const DataTableHeaderConfig: React.FC<Props> = ({
  totalRecords,
  pageSize,
  pageSizeOptions = [5, 10, 20, 50, 100],
  onPageSizeChange,
  onRefresh,
  refreshDisabled = false,
  loading = false,
}) => {
  const { t } = useTranslation("common");

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-[var(--color-text-secondary)]">
      <div>
        {t("total_items", "Total Records")}:{" "}
        <span className="font-semibold text-[var(--color-text-primary)]">
          {totalRecords ?? 0}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || refreshDisabled}
            title={t("refresh", "Refresh")}
            aria-label={t("refresh", "Refresh")}
            className="inline-flex items-center justify-center p-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--card-bg)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        )}

        <span>{t("show", "Show")}:</span>

        <select
          value={pageSize}
          onChange={(e) =>
            onPageSizeChange(Number(e.target.value))
          }
          className="px-2 py-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--card-bg)] text-[var(--color-text-primary)] font-medium outline-none focus:ring-1 focus:ring-[var(--color-primary)] transition-all cursor-pointer"
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        <span>{t("per_page", "per page")}</span>
      </div>
    </div>
  );
};