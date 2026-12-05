import type { FilterField } from "@/shared/components/DataTable/FiltterDataTable";
import type { TFunction } from "i18next";
import type { Option } from "@/shared/components/CustomSelect";
import type { CityFilters } from "../../model/types/city.types";

export const getCityFilters = (
  t: TFunction,
  countries: Option[] = []
): FilterField<CityFilters>[] => [
  {
    key: "is_active",
    label: t("filters.status", "الحالة"),
    type: "select",
    placeholder: t("filters.status_placeholder", "تصفية حسب الحالة"),
    options: [
      { label: t("filters.all", "الكل"), value: "" },
      { label: t("filters.active", "نشط"), value: "true" },
      { label: t("filters.inactive", "غير نشط"), value: "false" },
    ],
  },
  {
    key: "country_id",
    label: t("filters.country", "الدولة"),
    type: "select",
    placeholder: t("filters.country_placeholder", "اختر الدولة"),
    options: [
      { label: t("filters.all", "الكل"), value: "" },
      ...countries.map((country) => ({
        label: country.label,
        value: String(country.value),
      })),
    ],
  },
];