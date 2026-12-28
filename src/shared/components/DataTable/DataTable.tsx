import React, { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RefreshCw, X } from "lucide-react";

import type { Column, DataTableProps, RowId } from "./types";
import { useDataTable } from "./Hook/useDataTable";
import { Pagination } from "../Pagination/Pagination";
import { useLanguage } from "@/hooks/useLanguage";

import { DataTableHeaderConfig } from "./DataTableHeaderConfig";
import { DataTableDesktop } from "./DataTableDesktop";
import { DataTableMobile } from "./DataTableMobile";
import FilterDataTable from "./FiltterDataTable";

interface ExtendedDataTableProps<
  T extends { id: RowId },
  F extends object = Record<string, unknown>
> extends DataTableProps<T, F> {
  loading?: boolean;
}

export default function DataTable<
  T extends { id: RowId },
  F extends object = Record<string, unknown>
>({
  data,
  columns,
  paginationMode,
  filterSideServer,
  onRefresh,
  meta,
  loading = false,
  renderMobileCard,
  showTrashed,
  onEdit,
  onDelete,
  onRestore,
  filterFields = [],
  initialFilters = {},
  searchableFields = ["name", "title"],
  pageSize: propPageSize,
  pageSizeOptions,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
}: ExtendedDataTableProps<T, F>) {
  const { t } = useTranslation("common");
  const { dir } = useLanguage();

  const {
    activeCurrentPage,
    activeTotalPages,
    filters,
    setFilters,
    searchTerm,
    setSearchTerm,
    currentData,
    handlePageChange,
    handlePageSizeChange,
    handleRefresh,
    sortConfig,
    handleSort,
    pageSize,
    totalRecords,
    isRefreshDisabled,
  } = useDataTable({
    data,
    paginationMode,
    filterSideServer,
    onRefresh,
    meta,
    searchableFields,
    pageSize: propPageSize,
    initialFilters,
  });

  const hasActions = Boolean(onEdit || onDelete || onRestore);
  const hasData = currentData.length > 0;

  const selectedSet = useMemo(
    () => new Set<RowId>(selectedIds),
    [selectedIds]
  );

  const hasSelection = selectable && selectedIds.length > 0;
  const canChangeSelection = Boolean(onSelectionChange);

  const handleToggleRow = useCallback(
    (id: RowId) => {
      if (!onSelectionChange) return;

      const next = selectedSet.has(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id];

      onSelectionChange(next);
    },
    [selectedIds, selectedSet, onSelectionChange]
  );

  const handleToggleAllCurrentPage = useCallback(() => {
    if (!onSelectionChange) return;

    const pageIds = currentData.map((item) => item.id);

    if (pageIds.length === 0) return;

    const allPageSelected = pageIds.every((id) =>
      selectedSet.has(id)
    );

    if (allPageSelected) {
      const pageSet = new Set<RowId>(pageIds);

      onSelectionChange(
        selectedIds.filter((id) => !pageSet.has(id))
      );
    } else {
      onSelectionChange(
        Array.from(new Set<RowId>([...selectedIds, ...pageIds]))
      );
    }
  }, [currentData, selectedIds, selectedSet, onSelectionChange]);

  const handleClearSelection = useCallback(() => {
    onSelectionChange?.([]);
  }, [onSelectionChange]);

  const renderCellContent = useCallback(
    (col: Column<T>, item: T): React.ReactNode => {
      let value: unknown;

      if (col.accessor) {
        value =
          typeof col.accessor === "function"
            ? col.accessor(item)
            : item[col.accessor];
      }

      return col.render
        ? col.render(value, item)
        : (value as React.ReactNode);
    },
    []
  );

  const isEmpty = !loading && !hasData;
  const showPagination = activeTotalPages > 1;

  return (
    <div className="space-y-4" dir={dir}>
      {/* Filters */}
      <FilterDataTable<F>
        filterFields={filterFields}
        filters={filters}
        setFilters={setFilters}
        initialFilters={initialFilters}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {/* Table Controls */}
      <DataTableHeaderConfig
        totalRecords={totalRecords}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        onRefresh={onRefresh ? handleRefresh : undefined}
        onPageSizeChange={handlePageSizeChange}
        refreshDisabled={isRefreshDisabled || loading}
      />

      {/* Selection Toolbar */}
      {hasSelection && (
        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-primary)]/20 bg-[var(--color-primary)]/5 px-4 py-3"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--color-primary)] text-white px-2 text-xs">
              {selectedIds.length}
            </span>

            <span>
              {t("selected_items", {
                count: selectedIds.length,
                defaultValue: `${selectedIds.length} عنصر محدد`,
              })}
            </span>
          </div>

          <button
            type="button"
            disabled={!canChangeSelection || loading}
            onClick={handleClearSelection}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--card-bg)] hover:text-[var(--color-text)] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
            {t("clear_selection", {
              defaultValue: "إلغاء التحديد",
            })}
          </button>
        </div>
      )}

      {/* Table Container */}
      <div
        className="relative min-h-[240px] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--card-bg)] shadow-[var(--shadow-xs)] transition-shadow hover:shadow-[var(--shadow-sm)]"
        aria-busy={loading}
      >
        {/* Loading Overlay */}
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="absolute inset-0 z-30 flex items-center justify-center rounded-[var(--radius-xl)] bg-[var(--card-bg)]/85 p-6 backdrop-blur-[2px]"
          >
            <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--card-bg)] px-5 py-3 shadow-md">
              <RefreshCw className="h-5 w-5 animate-spin text-[var(--color-primary)] motion-reduce:animate-none" />

              <span className="text-sm font-medium text-[var(--color-text)]">
                {t("loading", {
                  defaultValue: "جاري تحميل البيانات...",
                })}
              </span>
            </div>
          </div>
        )}

        {/* Scrollable Table */}
        <div
          className={`max-h-[70vh] overflow-auto ${
            loading ? "pointer-events-none select-none" : ""
          }`}
        >
          {hasData ? (
            <>
              <DataTableDesktop
                data={currentData}
                columns={columns}
                sortConfig={sortConfig}
                onSort={handleSort}
                renderCellContent={renderCellContent}
                hasActions={hasActions}
                showTrashed={showTrashed}
                onEdit={onEdit}
                onDelete={onDelete}
                onRestore={onRestore}
                selectable={selectable}
                selectedIds={selectedIds}
                onToggleRow={handleToggleRow}
                onToggleAll={handleToggleAllCurrentPage}
              />

              <DataTableMobile
                data={currentData}
                columns={columns}
                renderMobileCard={renderMobileCard}
                renderCellContent={renderCellContent}
                showTrashed={showTrashed}
                onEdit={onEdit}
                onDelete={onDelete}
                onRestore={onRestore}
                selectable={selectable}
                selectedIds={selectedIds}
                onToggleRow={handleToggleRow}
              />
            </>
          ) : isEmpty ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-bg-muted)]">
                <RefreshCw className="h-6 w-6 text-[var(--color-text-muted)]" />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[var(--color-text)]">
                  {t("no_results", {
                    defaultValue: "لا توجد نتائج",
                  })}
                </h3>

                <p className="max-w-sm text-xs leading-6 text-[var(--color-text-muted)]">
                  {t("no_results_description", {
                    defaultValue:
                      "لم يتم العثور على بيانات مطابقة. جرّب تغيير البحث أو الفلاتر.",
                  })}
                </p>
              </div>
            </div>
          ) : (
            <div className="min-h-[240px]" />
          )}
        </div>
      </div>

      {/* Pagination */}
      {showPagination && (
        <Pagination
          currentPage={activeCurrentPage}
          lastPage={activeTotalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}