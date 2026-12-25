// src/pages/countries/ui/CountryPage.tsx
import { useCallback, useMemo, useState } from "react";
import { GlobeIcon, PlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import DataTable from "@/shared/components/DataTable/DataTable";
import { Button } from "@/shared/components/Button";
import { useLang } from "@/shared/context/LanguageContext";
import type { TranslatedText } from "@/shared/types/types";
import { useCountryPage } from "../../hooks/useCountryPage";
import type { Country } from "../../model/types/country.types";
import { getCountryColumns } from "../../constants/CountryColumns";
import ImportCountriesButton from "../componetns/ImportCountriesButton";
import { CountryStatsCards } from "../componetns/CountryStatsCards";
import CountryModal from "../componetns/modal/CountryModal";


export default function CountryPage() {
  const { t } = useTranslation(["countries", "common"]);
  const { lang } = useLang();

  const {
    // من useCountryTable
    currentData,
    status,
    isLoading,
    pagination,
    handleServerFilterOrPageChange,
    countryFilters,
    reload,

    // من useModal
    isOpen: isModalOpen,
    editingItem: editingCountry,
    openCreateModal,
    openEditModal,
    closeModal,

    // من useCountryActions
    handleDelete,
    handleStatusChange,
    handleBulkStatusChange,
    togglingId,
    isBulkUpdating,
    bulkStatusError,
  } = useCountryPage();

  const [selectedIds, setSelectedIds] = useState<(number | string)[]>([]);

  const handleDeleteRow = useCallback(
    (item: Country<TranslatedText>) => {
      setSelectedIds((prev) => prev.filter((id) => id !== item.id));
      return handleDelete(item.id);
    },
    [handleDelete]
  );

  const handleBulkUpdate = useCallback(
    async (isActive: boolean) => {
      if (selectedIds.length === 0 || isBulkUpdating) return;
      try {
        await handleBulkStatusChange(selectedIds, isActive);
        setSelectedIds([]);
      } catch {
        // bulkStatusError يتولى تتبع الخطأ
      }
    },
    [selectedIds, isBulkUpdating, handleBulkStatusChange]
  );

  const columns = useMemo(
    () =>
      getCountryColumns({
        t,
        lang,
        togglingId,
        onStatusChange: handleStatusChange,
      }),
    [t, lang, togglingId, handleStatusChange]
  );

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h1 className="text-xl lg:text-2xl font-bold text-[var(--color-text-primary)] flex items-center gap-3">
          <GlobeIcon className="w-6 h-6 text-[var(--color-primary)] shrink-0" />
          <span>{lang === "ar" ? "إدارة الدول" : "Country Management"}</span>
        </h1>

        <div className="flex items-center gap-3">
          <ImportCountriesButton />

          <Button onClick={openCreateModal} className="flex items-center gap-2">
            <PlusIcon className="w-4 h-4" />
            <span>{lang === "ar" ? "إضافة دولة" : "Add Country"}</span>
          </Button>
        </div>
      </div>

      {status && <CountryStatsCards stats={status} />}

      {bulkStatusError && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500"
        >
          {String(bulkStatusError)}
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs dark:border-gray-800 dark:bg-gray-900">
          <span className="font-medium">
            {selectedIds.length} {lang === "ar" ? "محدد" : "selected"}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              disabled={isBulkUpdating}
              onClick={() => handleBulkUpdate(true)}
            >
              {lang === "ar" ? "تفعيل" : "Activate"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={isBulkUpdating}
              onClick={() => handleBulkUpdate(false)}
            >
              {lang === "ar" ? "تعطيل" : "Deactivate"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isBulkUpdating}
              onClick={() => setSelectedIds([])}
            >
              {lang === "ar" ? "إلغاء" : "Clear"}
            </Button>
          </div>
        </div>
      )}

      {/* DataTable Component */}
      <DataTable<Country<TranslatedText>>
        data={currentData}
        loading={isLoading}
        meta={pagination}
        paginationMode={pagination?.type || "client"}
        filterSideServer={handleServerFilterOrPageChange}
        onRefresh={reload}
        columns={columns}
        filterFields={countryFilters}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        onDelete={handleDeleteRow}
        onEdit={(item) => openEditModal(item)}
      />

      {/* Country Modal (Create / Edit) */}
      <CountryModal
        isOpen={isModalOpen}
        closeModal={closeModal}
        country={editingCountry}
      />
    </div>
  );
}