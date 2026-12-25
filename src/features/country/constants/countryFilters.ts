// src/pages/countries/constants/CountryFilters.ts (أو hooks/getCountryFilters.ts)
import type { CountryFilters } from "@/features/country/model/types/country.types";
import type { FilterField } from "@/shared/components/DataTable/FiltterDataTable";
import type { TFunction } from "i18next";

export const getCountryFilters = (
  t: TFunction,
  _lang?: string
): FilterField<CountryFilters>[] => [
  {
    key: "status",
    label: t("filters.status"),
    type: "select",
    placeholder: t(
      "filters.status_placeholder"),
    options: [
      {
        label: t("filters.all"),
        value: "",
      },
      {
        label: t("filters.active"),
        value: "active",
      },
      {
        label: t("filters.inactive"),
        value: "inactive",
      },
    ],
  },
];