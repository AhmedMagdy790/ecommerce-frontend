// src/features/cities/hook/useCityTable.ts

import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { FilterField } from "@/shared/components/DataTable/FiltterDataTable";
import { useLang } from "@/shared/context/LanguageContext";
import { useCityStore } from "../../model/store/city.store";
import type { CityFilters } from "../../model/types/city.types";
import { getCityFilters } from "../constants/getCityFilters";
import { cityStatsStore } from "../../model/store/CityStatusHooks";
import { useCountryOptions } from "@/features/country/hooks/useCountryOptions";

export function useCityTable() {
  const { t } = useTranslation("common");
  const { lang } = useLang();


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
    resetFilters,
    setPage,
    showTrashed,
    setShowTrashed,
    items,
    fetchError,
    isFetching: isLoading,
    pagination,
    fetch,
  } = useCityStore();

   const countryStats = cityStatsStore(
      (state) => state.stats
    );

  const { countryOptions } = useCountryOptions();

  const handleServerFilterOrPageChange = useCallback(
    (params: unknown) => {
      const queryParams = (params as Record<string, unknown> | null) ?? {};

      const {
        page: nextPage,
        per_page: nextPerPage,
        search: nextSearch,
        ...incomingFilters
      } = queryParams;

      const normalizedFilters: CityFilters = {};
      Object.entries(incomingFilters).forEach(([key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          normalizedFilters[key] = value;
        }
      });

      const targetPage = Number(nextPage ?? 1);
      const targetPerPage = Number(nextPerPage ?? perPage);
      const targetSearch =
        typeof nextSearch === "string" ? nextSearch : search;

      resetFilters();
      setFilters(normalizedFilters);
      setPerPage(targetPerPage);
      setPage(targetPage);
      setSearch(targetSearch);

      fetch({
        page: targetPage,
        per_page: targetPerPage,
        search: targetSearch,
        sort_by: sortBy,
        sort_direction: sortDirection,
        ...normalizedFilters,
      });
    },
    [
      perPage,
      search,
      sortBy,
      sortDirection,
      setFilters,
      resetFilters,
      setPage,
      setPerPage,
      setSearch,
      fetch,
    ]
);

  const cityFilters: FilterField<CityFilters>[] = useMemo(
    () => getCityFilters(t, countryOptions, lang),
    [t, countryOptions, lang]
  );

  return {
    fetchError,
    showTrashed,
    setShowTrashed,
    isLoading,
    currentData: items,
    cityFilters,
    pagination,
    stats: countryStats,
    handleServerFilterOrPageChange,
    reload: () => {
      fetch({
        page,
        per_page: perPage,
        search,
        sort_by: sortBy,
        sort_direction: sortDirection,
        ...filters,
      });
    },
  };
}