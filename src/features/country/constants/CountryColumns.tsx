// src/pages/countries/constants/CountryColumns.tsx
import type { Column } from "@/shared/components/DataTable/types";
import type { TranslatedText } from "@/shared/types/types";
import { getLocalizedName } from "@/shared/utils/localizeName";
import type { TFunction } from "i18next";
import { MapPin } from "lucide-react";
import type { Country } from "../model/types/country.types";

type CountryRowData = Country<TranslatedText> & {
  cities_count?: number;
  cities?: Array<{ id: number | string; name: TranslatedText | string }>;
  is_active?: boolean;
};

interface GetCountryColumnsProps {
  t: TFunction;
  lang: string;
  showTrashed?: boolean;
  togglingId?: number | string | null;
  onStatusChange?: (id: number | string) => void;
}

export function getCountryColumns({
  t,
  lang,
  showTrashed,
  togglingId,
  onStatusChange,
}: GetCountryColumnsProps): Column<CountryRowData>[] {
  return [
    {
      id: "name",
      header: t("country.name", "Country Name"),
      accessor: (row) => getLocalizedName(row.name, lang),
      sortable: true,
    },
    {
      id: "code",
      header: t("country.code", "Code"),
      accessor: "code",
      sortable: true,
      render: (value) => (
        <span className="font-mono text-xs uppercase text-gray-600 dark:text-gray-300">
          {String(value ?? "")}
        </span>
      ),
    },
    {
      id: "phone_code",
      header: t("country.phone_code", "Dial Code"),
      accessor: "phone_code",
      render: (value) => (
        <span className="font-mono text-xs text-gray-600 dark:text-gray-300">
          +{String(value ?? "")}
        </span>
      ),
    },
    {
      id: "cities_count",
      header: t("country.cities", "Cities"),
      accessor: (row) => row.cities_count ?? row.cities?.length ?? 0,
      sortable: true,
      render: (value) => (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 dark:text-gray-300">
          <MapPin size={13} />
          {Number(value ?? 0)}
        </span>
      ),
    },
    {
      id: "is_active",
      header: t("status.label", "Status"),
      accessor: (row) => Boolean(row.is_active),
      sortable: true,
      render: (value, row) => {
        const isActive = Boolean(value);
        const isLoadingThis = togglingId === row.id;
        const isDisabled = Boolean(showTrashed || isLoadingThis);

        return (
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => {
              if (isDisabled || !onStatusChange) return;
              onStatusChange(row.id);
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
              isDisabled
                ? "opacity-60 cursor-not-allowed"
                : "cursor-pointer hover:opacity-80"
            } ${
              isActive
                ? "bg-[var(--color-success)]/10 text-[var(--color-success)] border-[var(--color-success)]/20"
                : "bg-[var(--color-error)]/10 text-[var(--color-error)] border-[var(--color-error)]/20"
            }`}
            title={
              !showTrashed
                ? t("status.toggle", "Click to change status")
                : undefined
            }
          >
            {isLoadingThis && (
              <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
            )}
            <span>
              {isActive
                ? t("status.active", "Active")
                : t("status.inactive", "Inactive")}
            </span>
          </button>
        );
      },
    },
  ];
}