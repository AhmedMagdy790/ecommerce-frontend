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
  if (aValue == null && bValue == null) return 0;
  if (aValue == null) return 1;
  if (bValue == null) return -1;

  if (typeof aValue === "string" && typeof bValue === "string") {
    return order === "asc"
      ? aValue.localeCompare(bValue, undefined, { numeric: true, sensitivity: "base" })
      : bValue.localeCompare(aValue, undefined, { numeric: true, sensitivity: "base" });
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

function buildRequestKey(payload: Record<string, unknown>): string | null {
  try {
    return JSON.stringify(payload) ?? null;
  } catch {
    return null;
  }
}

export function useDataTable<
  T extends { id: string | number },
  F extends object = Record<string, unknown>
>({
  data = [],
  paginationMode = "client",
  filterSideServer,
  onRefresh,
  meta,
  searchableFields,
  pageSize: initialPageSize = 10,
  initialFilters = {},
}: Pick<
  DataTableProps<T, F>,
  | "data"
  | "paginationMode"
  | "filterSideServer"
  | "onRefresh"
  | "meta"
  | "pageSize"
> & {
  searchableFields?: (keyof T | string)[];
  initialFilters?: Partial<F>;
}) {
  const [clientPage, setClientPage] = useState(1);
  const [serverPage, setServerPage] = useState(1);
  const [filters, setFiltersState] = useState<Partial<F>>(
    () => initialFilters
  );
  const [searchTerm, setSearchTermState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig<T>>({
    key: null,
    order: null,
  });

  const [pageSize, setPageSize] = useState(initialPageSize);
  const [prevInitialPageSize, setPrevInitialPageSize] = useState(initialPageSize);

  const [isRefreshDisabled, setIsRefreshDisabled] = useState(false);

  const isServerMode = paginationMode === "server" && Boolean(filterSideServer);
  const currentPage = isServerMode ? serverPage : clientPage;

  if (initialPageSize !== prevInitialPageSize) {
    setPrevInitialPageSize(initialPageSize);
    setPageSize(initialPageSize);
  }

  const pendingRequests = useRef(new Map<string, Promise<unknown>>());
  const isRefreshingRef = useRef(false);

  const setFilters = useCallback((nextFilters: SetStateAction<Partial<F>>) => {
    setServerPage(1);
    setClientPage(1);
    setFiltersState((prev) => {
      const resolved =
        typeof nextFilters === "function"
          ? (nextFilters as (p: Partial<F>) => Partial<F>)(prev)
          : nextFilters;
      return resolved;
    });
  }, []);

  const setSearchTerm = useCallback((nextSearch: SetStateAction<string>) => {
    setSearchTermState(nextSearch);
  }, []);

  const filterSideServerRef = useRef(filterSideServer);
  useEffect(() => {
    filterSideServerRef.current = filterSideServer;
  }, [filterSideServer]);

  const onRefreshRef = useRef(onRefresh);

  useEffect(() => {
    onRefreshRef.current = onRefresh;
  }, [onRefresh]);

  const sendServerRequest = useCallback(
    (page: number, options?: ServerRequestOptions) => {
      console.log("requestFilters", debouncedSearch)
      const fn = filterSideServerRef.current;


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

      const key = options?.force
        ? null
        : buildRequestKey({
            ...(requestFilters as Record<string, unknown>),
            force: false,
          });

      if (key) {
        const existingPending = pendingRequests.current.get(key);
        if (existingPending) {
          return existingPending;
        }
      }

      const request = Promise.resolve()
        .then(() => {

          return fn(requestFilters, options);
        })
        .then((result) => {
          console.log("[DataTable] Request completed:", result);
          return result;
        })
        .catch((error) => {
          console.error("[DataTable] Request failed:", error);
          throw error;
        })
        .finally(() => {
          if (key && pendingRequests.current.get(key) === request) {
            pendingRequests.current.delete(key);
          }
        });

      if (key) {
        pendingRequests.current.set(key, request);
      }
      return request;
    },
    [filters, debouncedSearch, pageSize]
  );

  const handleSort = useCallback((key: keyof T) => {
    setSortConfig((prev) => {
      const next =
        prev.key !== key ? "asc" : prev.order === "asc" ? "desc" : null;

      return {
        key: next ? key : null,
        order: next,
      };
    });
  }, []);

  useEffect(() => {
    if (searchTerm === debouncedSearch) return;

    const delay = searchTerm === "" ? 0 : 400;

    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setServerPage(1);
      setClientPage(1);
    }, delay);

    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearch]);


  useEffect(() => {
  if (!isServerMode) return;
  sendServerRequest(serverPage);
}, [isServerMode, serverPage, sendServerRequest]);

  const filteredData = useMemo(() => {
     console.log("isServerMode", isServerMode)
    if (isServerMode) {
      return data;
    }

     console.log("data", data)
     console.log("debouncedSearch", debouncedSearch)
     console.log("filters", filters)
     console.log("searchableFields", searchableFields)

    return filterItems(data, debouncedSearch, filters, searchableFields);
  }, [data, debouncedSearch, filters, isServerMode, searchableFields]);

  const sortedData = useMemo(() => {
    if (isServerMode || !sortConfig.key || !sortConfig.order) {
      return filteredData;
    }

    return [...filteredData].sort((a, b) =>
      compareValues(a[sortConfig.key!], b[sortConfig.key!], sortConfig.order)
    );
  }, [filteredData, sortConfig, isServerMode]);

  const totalPages = useMemo(() => {
    if (isServerMode) {
      return meta?.last_page ?? 1;
    }

    return Math.ceil(sortedData.length / pageSize) || 1;
  }, [isServerMode, meta?.last_page, sortedData.length, pageSize]);

  const activeCurrentPage = currentPage;

  const activeTotalPages =
    isServerMode ? meta?.last_page ?? 1 : totalPages;

  const currentData = useMemo(() => {
    if (isServerMode) {
      return sortedData;
    }

    const start = (clientPage - 1) * pageSize;
    const end = clientPage * pageSize;

    return sortedData.slice(start, end);
  }, [isServerMode, sortedData, clientPage, pageSize]);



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

  const handleRefresh = useCallback(async () => {
    if (isRefreshingRef.current || isRefreshDisabled) return;

    isRefreshingRef.current = true;
    setIsRefreshDisabled(true);

    try {
      if (onRefreshRef.current) {
        await onRefreshRef.current();
      } else {
        await sendServerRequest(activeCurrentPage, {
          force: true,
        });
      }
    } finally {
      isRefreshingRef.current = false;

      setTimeout(() => {
        setIsRefreshDisabled(false);
      }, 3000);
    }
  }, [
    sendServerRequest,
    activeCurrentPage,
    isRefreshDisabled,
  ]);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setServerPage(1);
    setClientPage(1);
  }, []);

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

    isRefreshDisabled,

    totalRecords:
      paginationMode === "server" ? meta?.total : sortedData.length,
  };
}