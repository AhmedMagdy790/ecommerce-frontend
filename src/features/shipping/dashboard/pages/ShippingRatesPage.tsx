import { useCallback, useMemo, useState } from "react";
import { Building2, DollarSign, PlusIcon, RefreshCw } from "lucide-react";
import DataTable from "@/shared/components/DataTable/DataTable";
import { useLang } from "@/shared/context/LanguageContext";
import { Button } from "@/shared/components/Button";
import { useTranslation } from "react-i18next";

import { getShippingRateColumns } from "../constants/shippingRateColumns";
import ShippingRateModal from "../components/ShippingRateModal";
import { useShippingRatePage } from "../../hooks/useShippingRatePage";
import { useShippingOptionsAll } from "../../hooks/useShippingOptionsAll";
import type { ShippingRate } from "../../model/types/rate.types";
import type { TranslatedText } from "@/shared/types/types";

interface CourierOption {
  id: number | string;
  name: string;
}

export default function ShippingRatesPage() {
  const { t } = useTranslation("shipping");
  const { lang } = useLang();

  const [selectedCourierId, setSelectedCourierId] = useState<string | number | null>(null);

  const {
    currentData,
    isLoading,
    pagination,
    stats,
    handleServerFilterOrPageChange,
    reload,
    shippingRateFilters,
    isOpen: isModalOpen,
    editingItem: editingRate,
    openCreateModal,
    openEditModal,
    closeModal,
    handleDelete,
    handleStatusChange,
    togglingId,
  } = useShippingRatePage({ courierId: selectedCourierId });

  const {
    courierOptions,
    isCouriersLoading,
    refreshCouriers,
  } = useShippingOptionsAll();

  const handleRefreshTable = useCallback(async () => {
    await reload();
  }, [reload]);

  // عزل العنصر قيد التعديل للمودال لتجنب تغيّر المرجع أثناء الإغلاق
  const modalEditingRate = useMemo<ShippingRate<TranslatedText> | null>(
    () => (isModalOpen ? editingRate ?? null : null),
    [isModalOpen, editingRate]
  );

  const courierCards = useMemo<CourierOption[]>(
    () =>
      courierOptions.map((option) => ({
        id: option.value,
        name: option.label,
      })),
    [courierOptions]
  );

  const handleSelectCourier = useCallback((courierId: string | number) => {
    setSelectedCourierId(courierId);
  }, []);

  const handleDeleteRow = useCallback(
    (item: ShippingRate) => handleDelete(item.id),
    [handleDelete]
  );

  const columns = useMemo(
    () =>
      getShippingRateColumns({
        t,
        lang,
        togglingId,
        onStatusChange: handleStatusChange,
      }),
    [t, lang, togglingId, handleStatusChange]
  );

  const rateSearchableFields = useMemo(
    () => [
      "name",
      "title",
      "city_name",
      "city.name",
      "governorate_name",
      "governorate.name",
      "courier.name",
      "shipping_courier_id",
      "city_id",
    ],
    []
  );

  const selectedCourierKey =
    selectedCourierId != null ? String(selectedCourierId) : null;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <h1 className="text-xl lg:text-2xl font-bold text-[var(--color-text-primary)] flex items-center gap-3">
          <DollarSign className="w-6 h-6 text-[var(--color-primary)] shrink-0" />
          <span>{lang === "ar" ? "إدارة أسعار الشحن" : "Shipping Rate Management"}</span>
        </h1>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => void refreshCouriers()}
            disabled={isCouriersLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isCouriersLoading ? "animate-spin" : ""}`} />
            <span>{lang === "ar" ? "تحديث الشركات" : "Refresh Couriers"}</span>
          </Button>

          {selectedCourierKey && (
            <>
              <Button
                variant="outline"
                onClick={() => setSelectedCourierId(null)}
              >
                {lang === "ar" ? "تغيير الشركة" : "Change Courier"}
              </Button>
              <Button onClick={openCreateModal} className="flex items-center gap-2">
                <PlusIcon className="w-4 h-4" />
                <span>{lang === "ar" ? "إضافة سعر شحن" : "Add Shipping Rate"}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Step 1: اختيار شركة الشحن أولاً */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
          <Building2 className="w-4 h-4" />
          <span>
            {lang === "ar"
              ? "1. اختر شركة الشحن لعرض الأسعار والإعدادات الخاصة بها"
              : "1. Select a shipping courier to view its rates"}
          </span>
        </div>

        {isCouriersLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/40 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {courierCards.map((courier) => {
              const isSelected = String(courier.id) === selectedCourierKey;
              return (
                <button
                  key={String(courier.id)}
                  type="button"
                  onClick={() => handleSelectCourier(courier.id)}
                  className={`p-4 rounded-xl border text-start transition ${
                    isSelected
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 font-semibold"
                      : "border-[var(--color-border)] hover:border-[var(--color-primary)]/60"
                  }`}
                >
                  <div className="text-sm">{courier.name}</div>
                  <div className="text-xs opacity-70 mt-1">ID: {courier.id}</div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Step 2: إظهار محتوى الشركة بعد اختيارها */}
      {!selectedCourierKey ? (
        <div className="p-8 rounded-xl border border-dashed border-[var(--color-border)] text-center text-sm text-[var(--color-text-secondary)]">
          {lang === "ar"
            ? "اختر شركة شحن من الأعلى أولاً لإظهار جدول الأسعار وإدارة الإضافة والتعديل."
            : "Select a courier above to display its rates table."}
        </div>
      ) : (
        <>
          {stats && (
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-xs opacity-70">
                  {lang === "ar" ? "الإجمالي" : "Total"}
                </div>
                <div className="text-lg font-bold">{stats.total}</div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-xs opacity-70">
                  {lang === "ar" ? "نشط" : "Active"}
                </div>
                <div className="text-lg font-bold">{stats.active}</div>
              </div>
              <div className="p-3 rounded-xl border border-[var(--color-border)]">
                <div className="text-xs opacity-70">
                  {lang === "ar" ? "غير نشط" : "Inactive"}
                </div>
                <div className="text-lg font-bold">{stats.inactive}</div>
              </div>
            </div>
          )}

          <DataTable<ShippingRate<TranslatedText>>
            data={currentData}
            searchableFields={rateSearchableFields}
            loading={isLoading}
            meta={pagination ?? undefined}
            paginationMode={pagination?.type || "server"}
            filterSideServer={handleServerFilterOrPageChange}
            columns={columns}
            onRefresh={handleRefreshTable}
            filterFields={shippingRateFilters}
            onDelete={handleDeleteRow}
            onEdit={(item) => openEditModal(item)}
          />

          <ShippingRateModal
            key={`${modalEditingRate?.id ?? "new"}-${selectedCourierKey}-${isModalOpen ? "open" : "closed"}`}
            isOpen={isModalOpen}
            closeModal={closeModal}
            rate={modalEditingRate}
            defaultCourierId={selectedCourierId}
          />
        </>
      )}
    </div>
  );
}