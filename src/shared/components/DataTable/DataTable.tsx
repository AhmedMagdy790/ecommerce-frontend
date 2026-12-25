import React, { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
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

  const selectedSet = useMemo(() => new Set<RowId>(selectedIds), [selectedIds]);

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

    const allPageSelected = pageIds.every((id) => selectedSet.has(id));
    if (allPageSelected) {
      const pageSet = new Set<RowId>(pageIds);
      onSelectionChange(selectedIds.filter((id) => !pageSet.has(id)));
    } else {
      onSelectionChange(Array.from(new Set<RowId>([...selectedIds, ...pageIds])));
    }
  }, [currentData, selectedIds, selectedSet, onSelectionChange]);

  const renderCellContent = useCallback(
    (col: Column<T>, item: T): React.ReactNode => {
      let value: unknown = undefined;

      if (col.accessor) {
        value =
          typeof col.accessor === "function"
            ? col.accessor(item)
            : item[col.accessor];
      }

      if (col.render) {
        return col.render(value, item);
      }
      return value as React.ReactNode;
    },
    []
  );

  const hasData = currentData.length > 0;

  return (
    <div className="space-y-4" dir={dir}>
      <FilterDataTable<F>
        filterFields={filterFields}
        filters={filters}
        setFilters={setFilters}
        initialFilters={initialFilters}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      <DataTableHeaderConfig
        totalRecords={totalRecords}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        onRefresh={onRefresh ? handleRefresh : undefined}
        onPageSizeChange={handlePageSizeChange}
        refreshDisabled={isRefreshDisabled}
      />

      <div className="relative bg-[var(--card-bg)] backdrop-blur-xl rounded-[var(--radius-xl)] border border-[var(--color-border)] overflow-x-auto shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-sm)] transition-all">
        {loading && (
          <div className="absolute inset-0 bg-[var(--card-bg)]/80 backdrop-blur-sm z-10 flex items-center justify-center p-12 text-sm text-[var(--color-text-muted)]">
            <div className="flex items-center gap-3 animate-pulse">
              <div className="w-5 h-5 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
              <span>{t("loading") || "Loading..."}</span>
            </div>
          </div>
        )}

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
        ) : !loading ? (
          <div className="p-12 text-center text-sm text-[var(--color-text-muted)]">
            {t("no_results")}
          </div>
        ) : (
          <div className="h-48" />
        )}
      </div>

      <Pagination
        currentPage={activeCurrentPage}
        lastPage={activeTotalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}