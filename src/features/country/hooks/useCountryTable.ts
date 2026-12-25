// src/pages/countries/hooks/useCountryTable.ts
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { FilterField } from "@/shared/components/DataTable/FiltterDataTable";
import { useCountryStore } from "../model/store/useCountryStore";
import { countryStatsStore } from "../model/store/CountryStatusHooks";
import type { CountryFilters } from "../model/types/country.types";
// لو عندك دالة فلاتر للدول اربطها هنا:
import { getCountryFilters } from "../constants/countryFilters.ts";

export function useCountryTable() {
  const { t: tc } = useTranslation("common");

  const {
    page,
    perPage,
    setPerPage,
    search,
    filters,
    sortBy,
    sortDirection,
    setSearch,
    setFilters,
    setPage,

    items,
    fetchError,
    isFetching: isLoading,
    pagination,
    fetch,
  } = useCountryStore();

  const countryStats = countryStatsStore((state) => state.stats);

  const buildParams = useCallback(
    (): CountryFilters => ({
      page,
      per_page: perPage,
      search,
      sort_by: sortBy,
      sort_direction: sortDirection,
      ...filters,
    }),
    [page, perPage, search, sortBy, sortDirection, filters],
  );

  useEffect(() => {
    fetch(buildParams());
  }, [fetch, buildParams]);

  const lastFiltersRef = useRef(JSON.stringify(filters));

  const handleServerFilterOrPageChange = useCallback(
    (params: unknown) => {
      const queryParams = (params as Record<string, any>) || {};

      if (queryParams.page !== undefined && Number(queryParams.page) !== page) {
        setPage(Number(queryParams.page));
        return;
      }

      if (
        queryParams.per_page !== undefined &&
        Number(queryParams.per_page) !== perPage
      ) {
        setPerPage(Number(queryParams.per_page));
        setPage(1);
        return;
      }

      if (queryParams.search !== undefined && queryParams.search !== search) {
        setSearch(queryParams.search);
        setPage(1);
        return;
      }

      const {
        search: _,
        page: __,
        per_page: ___,
        filters: explicitFilters,
        ...restFilters
      } = queryParams;

      const incomingFilters = explicitFilters ?? restFilters;
      const incomingFiltersString = JSON.stringify(incomingFilters);

      if (incomingFiltersString !== lastFiltersRef.current) {
        lastFiltersRef.current = incomingFiltersString;
        setFilters(incomingFilters);
        setPage(1);
      }
    },
    [page, perPage, search, setSearch, setPage, setPerPage, setFilters],
  );

  const countryFilters: FilterField<CountryFilters>[] = useMemo(
    () => getCountryFilters(tc),
    [tc],
  );

  const reload = useCallback(() => {
    fetch(buildParams());
  }, [fetch, buildParams]);

  return {
    fetchError,
    isLoading,
    currentData: items,
    status: countryStats,
    countryFilters,
    pagination,
    handleServerFilterOrPageChange,
    reload,
  };
}