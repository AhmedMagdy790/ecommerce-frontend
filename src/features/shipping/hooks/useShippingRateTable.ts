// src/features/shipping/hooks/useShippingRateTable.ts

import { useCallback, useMemo, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import type { FilterField } from "@/shared/components/DataTable/FiltterDataTable";
import { useShippingRateStore } from "../model/store/shippingRate.store";
import { useShippingRatesByCourier } from "./useShippingRatesByCourier";
import type { ShippingRateFilters } from "../model/types/rate.types";
import { getShippingRateFilters } from "../dashboard/constants/shippingRateFilters";

interface UseShippingRateTableParams {
  courierId?: number | string | null;
}

export function useShippingRateTable({ courierId = null }: UseShippingRateTableParams = {}) {
  const { t } = useTranslation("common");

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
    isFetching: isStoreLoading,
    pagination: storePagination,
    fetch,
    reload: storeReload,
  } = useShippingRateStore();

  console.log("courierId", courierId)
  const hasCourier = courierId != null && courierId !== "";

  // إرجاع الصفحة للأولى عند تغيير الشركة المختارة
  const prevCourierRef = useRef(courierId);
  useEffect(() => {
    if (prevCourierRef.current !== courierId) {
      prevCourierRef.current = courierId;
      setPage(1);
    }
  }, [courierId, setPage]);

  const queryFilters = useMemo<Omit<ShippingRateFilters, "shipping_courier_id">>(
    () => ({
      page,
      per_page: perPage,
      search: search || undefined,
      sort_by: sortBy || undefined,
      sort_direction: sortDirection || undefined,
      ...filters,
    }),
    [page, perPage, search, sortBy, sortDirection, filters]
  );

  const courierQuery = useShippingRatesByCourier({
    courierId,
    filters: queryFilters,
    enabled: hasCourier,
  });

  useEffect(() => {
    if (hasCourier) return;

    fetch({
      page,
      per_page: perPage,
      search,
      sort_by: sortBy,
      sort_direction: sortDirection,
      ...filters,
    });
  }, [
    hasCourier,
    page,
    perPage,
    search,
    sortBy,
    sortDirection,
    filters,
    fetch,
  ]);

  const lastFiltersRef = useRef(JSON.stringify(filters));

  const handleServerFilterOrPageChange = useCallback(
    (params: unknown) => {
      const queryParams = (params as Record<string, any>) || {};

      if (queryParams.page !== undefined && Number(queryParams.page) !== page) {
        setPage(Number(queryParams.page));
        return;
      }

      if (queryParams.per_page !== undefined && Number(queryParams.per_page) !== perPage) {
        setPerPage(Number(queryParams.per_page));
        setPage(1);
        return;
      }

      if (queryParams.search !== undefined && queryParams.search !== search) {
        setSearch(queryParams.search);
        setPage(1);
        return;
      }

      const { search: _, page: __, per_page: ___, filters: explicitFilters, ...restFilters } = queryParams;
      const incomingFilters = explicitFilters ?? restFilters;
      const incomingFiltersString = JSON.stringify(incomingFilters);

      if (incomingFiltersString !== lastFiltersRef.current) {
        lastFiltersRef.current = incomingFiltersString;
        setFilters(incomingFilters);
        setPage(1);
      }
    },
    [page, perPage, search, setSearch, setPage, setPerPage, setFilters]
  );

  const shippingRateFilters: FilterField<ShippingRateFilters>[] = useMemo(
    () => getShippingRateFilters(t),
    [t]
  );

  const reload = useCallback(() => {
    if (hasCourier) {
      return courierQuery.refetchShippingRates();
    }
    return storeReload();
  }, [hasCourier, courierQuery, storeReload]);

  return {
    fetchError: hasCourier ? courierQuery.shippingRatesError : fetchError,
    isLoading: hasCourier ? courierQuery.isShippingRatesLoading : isStoreLoading,
    isFetching: hasCourier ? courierQuery.isShippingRatesFetching : isStoreLoading,
    currentData: hasCourier ? courierQuery.shippingRates : items,
    stats: hasCourier ? courierQuery.shippingRatesStats : null,
    shippingRateFilters,
    pagination: hasCourier ? courierQuery.shippingRatesPagination : storePagination,
    handleServerFilterOrPageChange,
    reload,
    refetch: reload,
  };
}