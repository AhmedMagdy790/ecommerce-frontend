// src/shared/components/DataTable/DataTableDesktop.tsx
import React, { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import type { Column, RowId } from "./types";
import type { SortConfig } from "./Hook/useDataTable";
import { TableActions } from "./TableActions";

interface Props<T> {
  data: T[];
  columns: Column<T>[];
  sortConfig: SortConfig<T>;
  onSort: (key: keyof T) => void;
  renderCellContent: (col: Column<T>, item: T) => React.ReactNode;
  hasActions: boolean;
  showTrashed?: boolean;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onRestore?: (item: T) => void;
  selectable?: boolean;
  selectedIds?: RowId[];
  onToggleRow?: (id: RowId) => void;
  onToggleAll?: () => void;
}

export function DataTableDesktop<T extends { id: RowId }>({
  data,
  columns,
  sortConfig,
  onSort,
  renderCellContent,
  hasActions,
  showTrashed,
  onEdit,
  onDelete,
  onRestore,
  selectable = false,
  selectedIds = [],
  onToggleRow,
  onToggleAll,
}: Props<T>) {
  const { t } = useTranslation("common");
  const selectAllRef = useRef<HTMLInputElement | null>(null);

  const selectedSet = useMemo(() => new Set<RowId>(selectedIds), [selectedIds]);
  const pageIds = useMemo(() => data.map((item) => item.id), [data]);
  const selectedOnPageCount = useMemo(
    () => pageIds.filter((id) => selectedSet.has(id)).length,
    [pageIds, selectedSet]
  );

  const allPageSelected =
    pageIds.length > 0 && selectedOnPageCount === pageIds.length;
  const isIndeterminate =
    selectedOnPageCount > 0 && selectedOnPageCount < pageIds.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = isIndeterminate;
    }
  }, [isIndeterminate]);

  return (
    <div className="hidden md:block">
      <table className="w-full text-start border-collapse">
        <thead className="bg-[var(--color-surface-secondary)] border-b border-[var(--color-border)]">
          <tr>
            {selectable && (
              <th className="p-4 w-12 text-center">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={() => onToggleAll?.()}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={t("selectAll", "Select all rows on page")}
                  className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] cursor-pointer"
                />
              </th>
            )}

            {columns.map((col, index) => {
              const sortKey = (col.sortKey ||
                (typeof col.accessor === "string"
                  ? col.accessor
                  : col.id || `col-${index}`)) as keyof T;
              const isSorted = sortConfig.key === sortKey;
              const isSortable = col.sortable !== false;

              return (
                <th
                  key={String(col.id || col.accessor || index)}
                  onClick={() => isSortable && onSort(sortKey)}
                  className={`
                    p-4 text-start text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)] transition-colors
                    ${isSortable ? "cursor-pointer select-none hover:text-[var(--color-text-primary)]" : ""}
                    ${col.className ?? ""}
                  `}
                >
                  <div className="flex items-center gap-2">
                    <span>{col.header}</span>
                    {isSortable && (
                      <span className="shrink-0 text-[var(--color-text-muted)]">
                        {!isSorted && (
                          <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />
                        )}
                        {isSorted && sortConfig.order === "asc" && (
                          <ArrowUp className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                        )}
                        {isSorted && sortConfig.order === "desc" && (
                          <ArrowDown className="w-3.5 h-3.5 text-[var(--color-primary)]" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              );
            })}

            {hasActions && (
              <th className="p-4 text-center text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)]">
                {t("actionsLabel", "Actions")}
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-[var(--color-border)]">
          {data.map((item) => {
            const isChecked = selectedSet.has(item.id);

            return (
              <tr
                key={`row-${item.id}`}
                className={`group relative transition-colors ${
                  isChecked
                    ? "bg-[var(--color-primary)]/5 hover:bg-[var(--color-primary)]/10"
                    : "hover:bg-[var(--color-surface-secondary)]/50"
                }`}
              >
                {selectable && (
                  <td className="p-4 w-12 text-center">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleRow?.(item.id)}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={t("selectRow", "Select row")}
                      className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-primary)] cursor-pointer"
                    />
                  </td>
                )}

                {columns.map((col, idx) => {
                  const cellKey = col.id
                    ? String(col.id)
                    : typeof col.accessor === "string"
                    ? col.accessor
                    : `cell-${idx}`;
                  return (
                    <td
                      key={`cell-${item.id}-${cellKey}`}
                      className={`p-4 text-sm text-[var(--color-text-primary)] ${
                        col.className ?? ""
                      }`}
                    >
                      {renderCellContent(col, item)}
                    </td>
                  );
                })}

                {hasActions && (
                  <td className="p-4 text-sm transition text-center">
                    <TableActions
                      item={item}
                      showTrashed={showTrashed}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onRestore={onRestore}
                    />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}