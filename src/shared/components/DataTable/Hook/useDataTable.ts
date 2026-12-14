import {
  useState,
  useMemo,
  useEffect,
  useCallback,
  type SetStateAction,
  useRef,
} from "react";

import type { DataTableProps } from "../types";
import { filterItems } from "../helpers/filterItems";

export type SortOrder = "asc" | "desc" | null;

export interface SortConfig<T> {
  key: keyof T | null;
  order: SortOrder;
}

export interface ServerRequestOptions {
  force?: boolean;
}

function compareValues(
  aValue: unknown,
  bValue: unknown,
  order: SortOrder
): number {
  if (aValue == null) return 1;
  if (bValue == null) return -1;

  if (typeof aValue === "string" && typeof bValue === "string") {
    return order === "asc"
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue);
  }

  if (aValue instanceof Date && bValue instanceof Date) {
    return order === "asc"
      ? aValue.getTime() - bValue.getTime()
      : bValue.getTime() - aValue.getTime();
  }

  if (aValue < bValue) {
    return order === "asc" ? -1 : 1;
  }

  if (aValue > bValue) {
    return order === "asc" ? 1 : -1;
  }

  return 0;
}

export function useDataTable<
  T extends { id: string | number },
  F extends Record<string, unknown> = Record<string, unknown>
>({
  data = [],
  paginationMode = "client",
  filterSideServer,
  meta,
  searchableFields,
  pageSize: initialPageSize = 10,
}: Pick<
  DataTableProps<T, F>,
  "data" | "paginationMode" | "filterSideServer" | "meta" | "pageSize"
> & {
  searchableFields?: (keyof T | string)[];
}) {
  // ==================== States ====================

  const [clientPage, setClientPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [filters, setFiltersState] = useState<Partial<F>>({});
  const [searchTerm, setSearchTermState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig<T>>({
    key: null,
    order: null,
  });
  const [pageSize, setPageSize] = useState(initialPageSize);

  const pendingRequests = useRef(new Map<string, Promise<unknown>>());

  // ==================== Filter & Search Handlers ====================

  const setFilters = useCallback(
    (nextFilters: SetStateAction<Partial<F>>) => {
      setServerPage(1);
      setClientPage(1);
      setFiltersState(nextFilters);
    },
    []
  );

  const setSearchTerm = useCallback(
    (nextSearch: SetStateAction<string>) => {
      setSearchTermState(nextSearch);
    },
    []
  );

  // ==================== Derived Values ====================

  const currentPage =
    paginationMode === "server" ? serverPage : clientPage;

  // ==================== Server Request ====================

  const filterSideServerRef = useRef(filterSideServer);
  useEffect(() => {
    filterSideServerRef.current = filterSideServer;
  }, [filterSideServer]);

  const sendServerRequest = useCallback(
    (page: number, options?: ServerRequestOptions) => {
      const fn = filterSideServerRef.current as
        | ((
            reqFilters: F & { search: string; page: number; per_page: number },
            reqOptions?: ServerRequestOptions
          ) => unknown)
        | undefined;

      if (!fn) return;

      const requestFilters = {
        ...filters,
        search: debouncedSearch,
        page,
        per_page: pageSize,
      } as F & {
        search: string;
        page: number;
        per_page: number;
      };

      const key = JSON.stringify({
        ...requestFilters,
        force: Boolean(options?.force),
      });

      const existingPending = pendingRequests.current.get(key);
      if (existingPending) {
        return existingPending;
      }

      const request = Promise.resolve()
        .then(() => fn(requestFilters, options))
        .finally(() => {
          if (pendingRequests.current.get(key) === request) {
            pendingRequests.current.delete(key);
          }
        });

      pendingRequests.current.set(key, request);
      return request;
    },
    [filters, debouncedSearch, pageSize]
  );

  // ==================== Sorting ====================

  const handleSort = useCallback((key: keyof T) => {
    setSortConfig((prev) => {
      const next =
        prev.key !== key
          ? "asc"
          : prev.order === "asc"
            ? "desc"
            : null;

      return {
        key: next ? key : null,
        order: next,
      };
    });
  }, []);

  // ==================== Search Debounce ====================

  useEffect(() => {
    if (searchTerm === debouncedSearch) return;

    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setServerPage(1);
      setClientPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearch]);

  // ==================== Server Pagination ====================

  useEffect(() => {
    if (paginationMode !== "server") return;
    sendServerRequest(serverPage);
  }, [paginationMode, serverPage, sendServerRequest]);

  // ==================== Client Filtering ====================

  const filteredData = useMemo(() => {
    if (paginationMode === "server") {
      return data;
    }

    return filterItems(
      data,
      debouncedSearch,
      filters,
      searchableFields
    );
  }, [
    data,
    debouncedSearch,
    filters,
    paginationMode,
    searchableFields,
  ]);

  // ==================== Sorting ====================

  const sortedData = useMemo(() => {
    if (
      paginationMode === "server" ||
      !sortConfig.key ||
      !sortConfig.order
    ) {
      return filteredData;
    }

    return [...filteredData].sort((a, b) =>
      compareValues(
        a[sortConfig.key!],
        b[sortConfig.key!],
        sortConfig.order
      )
    );
  }, [filteredData, sortConfig, paginationMode]);

  // ==================== Pagination ====================

  const totalPages = useMemo(() => {
    if (paginationMode === "server") {
      return meta?.last_page ?? 1;
    }

    return Math.ceil(sortedData.length / pageSize) || 1;
  }, [paginationMode, meta?.last_page, sortedData.length, pageSize]);

  const activeCurrentPage = currentPage;

  const activeTotalPages =
    paginationMode === "server" ? meta?.last_page ?? 1 : totalPages;

  // ==================== Current Data ====================

  const currentData = useMemo(() => {
    if (paginationMode === "server") {
      return sortedData;
    }

    const start = (clientPage - 1) * pageSize;
    const end = clientPage * pageSize;

    return sortedData.slice(start, end);
  }, [paginationMode, sortedData, clientPage, pageSize]);

  // ==================== Page Change ====================

  const handlePageChange = useCallback(
    (page: number) => {
      if (page < 1 || page > activeTotalPages) {
        return;
      }

      if (paginationMode === "server") {
        setServerPage(page);
        return;
      }

      setClientPage(page);
    },
    [activeTotalPages, paginationMode]
  );

  // ==================== Refresh Table ====================

  const handleRefresh = useCallback(() => {
    if (paginationMode === "server") {
      return sendServerRequest(activeCurrentPage, { force: true });
    }
  }, [paginationMode, sendServerRequest, activeCurrentPage]);

  // ==================== Page Size Change ====================

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setServerPage(1);
    setClientPage(1);
  }, []);

  // ==================== Return ====================

  return {
    currentPage,
    activeCurrentPage,
    totalPages,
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
    setPageSize,

    totalRecords:
      paginationMode === "server" ? meta?.total : sortedData.length,
  };
}