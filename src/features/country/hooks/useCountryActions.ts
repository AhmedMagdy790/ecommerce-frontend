// src/features/countries/hooks/useCountryActions.ts

import { useCallback } from "react";
import { confirm } from "@/shared/components/confirmModal/confirm";
import { useCountryStore } from "../model/store/useCountryStore";
import { useTranslation } from "react-i18next";

export function useCountryActions() {
  const { t } = useTranslation("countries");
  const { t: tc } = useTranslation("common");

  const {
    delete: deleteCountry,
    toggleStatus,
    bulkUpdateStatus,
    isToggling,
    bulkStatusError,
    isBulkUpdating,
    toggleError,
    togglingId,
  } = useCountryStore();

  const handleDelete = useCallback(
    async (id: number | string) => {
      const result = await confirm({
        title: t("delete.title", "Delete Country"),
        description: t(
          "delete.description",
          "Are you sure you want to delete this country? This action cannot be undone."
        ),
        confirmText: tc("confirm", "Confirm"),
        cancelText: tc("cancel", "Cancel"),
      });

      if (!result || !id) return;

      await deleteCountry(id);
    },
    [deleteCountry, t, tc]
  );

  const handleStatusChange = useCallback(
    async (id: number | string) => {
      await toggleStatus(id);
    },
    [toggleStatus]
  );

  const handleBulkStatusChange = useCallback(
    async (ids: Array<number | string>, isActive: boolean) => {
      const normalizedIds = Array.from(
        new Set(ids.filter((id) => id !== null && id !== undefined && id !== ""))
      );

      if (normalizedIds.length === 0) return;

      const confirmed = await confirm({
        title: isActive
          ? t("bulk.activateTitle", "Activate Selected Countries")
          : t("bulk.deactivateTitle", "Deactivate Selected Countries"),
        description: isActive
          ? t("bulk.activateDescription", {
              count: normalizedIds.length,
              defaultValue: "Activate {{count}} selected countries?",
            })
          : t("bulk.deactivateDescription", {
              count: normalizedIds.length,
              defaultValue: "Deactivate {{count}} selected countries?",
            }),
        confirmText: tc("confirm", "Confirm"),
        cancelText: tc("cancel", "Cancel"),
      });

      if (!confirmed) return;

      await bulkUpdateStatus({
        ids: normalizedIds,
        is_active: isActive,
      });
    },
    [bulkUpdateStatus, t, tc]
  );

  return {
    handleDelete,
    handleStatusChange,
    handleBulkStatusChange,
    isToggling,
    toggleError,
    togglingId,
    isBulkUpdating,
    bulkStatusError,
  };
}