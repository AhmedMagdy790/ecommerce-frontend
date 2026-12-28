import { useMemo, useState } from "react";
import {
  RefreshCwIcon,
  RotateCcwIcon,
  UploadCloudIcon,
} from "lucide-react";

import BaseModal from "@/shared/components/BaseModal";
import { Button } from "@/shared/components/Button";
import CustomSelect from "@/shared/components/CustomSelect";
import { RadioGroup, type RadioOption } from "@/shared/components/RadioGroup";
import { getErrorMessage } from "@/shared/utils/handleServerError";
import { Checkbox } from "@/shared/components/ui/Checkbox";

import { useCmsSnapshots } from "../hooks/useCmsSnapshots";

interface CmsSnapshotsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CmsSnapshotsModal({
  isOpen,
  onClose,
  onSuccess,
}: CmsSnapshotsModalProps) {
  const {
    options,
    isLoadingOptions,
    refetchOptions,
    syncSnapshots,
    publishSnapshots,
    report,
    isSubmitting,
    error,
    resetReports,
  } = useCmsSnapshots({
    enabled: isOpen,
    onSuccess,
  });

  const [selectedSlug, setSelectedSlug] = useState("");
  const [selectedLocale, setSelectedLocale] = useState("");
  const [force, setForce] = useState(false);
  const [freshCache, setFreshCache] = useState(true);

  const handleClose = () => {
    if (isSubmitting) return;

    setSelectedSlug("");
    setSelectedLocale("");
    setForce(false);
    setFreshCache(true);

    resetReports();
    onClose();
  };

  const handleSyncClick = async () => {
    await syncSnapshots({
      slugs: selectedSlug ? [selectedSlug] : undefined,
      locales: selectedLocale ? [selectedLocale] : undefined,
      fresh_cache: freshCache,
      force,
    });
  };

  const handlePublishClick = async () => {
    await publishSnapshots({
      slugs: selectedSlug ? [selectedSlug] : undefined,
      locales: selectedLocale ? [selectedLocale] : undefined,
      force: true,
      fresh_cache: freshCache,
    });
  };

  const localeOptions = useMemo<RadioOption[]>(() => {
    return (options?.locales ?? []).map((locale) => ({
      label: locale.toUpperCase(),
      value: locale,
    }));
  }, [options?.locales]);

  const slugOptions = useMemo(() => {
    const list =
      options?.slugs.map((item) => ({
        label: `${item.slug} ${
          item.is_active ? "(نشطة)" : "(غير نشطة)"
        }`,
        value: item.slug,
      })) ?? [];

    return [
      { label: "كل الصفحات النشطة", value: "" },
      ...list,
    ];
  }, [options?.slugs]);

  const errorMessage = getErrorMessage(error, "");

  return (
    <BaseModal
      isOpen={isOpen}
      isLoading={isSubmitting}
      closeModal={handleClose}
      title="مزامنة ونشر Snapshots (Cloudflare R2)"
      description="إدارة نشر الصفحات ومزامنة ملفات Cloudflare R2 وتنظيف الملفات القديمة"
      maxWidth="max-w-xl"
      action={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            disabled={isLoadingOptions || isSubmitting}
            onClick={() => void refetchOptions()}
            className="flex items-center gap-2"
          >
            <RotateCcwIcon
              className={`w-4 h-4 ${
                isLoadingOptions ? "animate-spin" : ""
              }`}
            />
            <span>تحديث القائمة</span>
          </Button>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={handlePublishClick}
              className="flex items-center gap-2"
            >
              <UploadCloudIcon className="w-4 h-4" />
              <span>
                {selectedSlug ? "نشر الصفحة المحددة" : "نشر كل الصفحات"}
              </span>
            </Button>

            <Button
              type="button"
              disabled={isSubmitting}
              onClick={handleSyncClick}
              className="flex items-center gap-2"
            >
              <RefreshCwIcon
                className={`w-4 h-4 ${
                  isSubmitting ? "animate-spin" : ""
                }`}
              />
              <span>
                {isSubmitting ? "جاري التنفيذ..." : "مزامنة R2 (Sync)"}
              </span>
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        {errorMessage && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-500">
            {errorMessage}
          </div>
        )}

        {isLoadingOptions ? (
          <p className="text-sm opacity-75">
            جاري تحميل الخيارات...
          </p>
        ) : (
          <>
            <CustomSelect
              label="الصفحة"
              placeholder="كل الصفحات النشطة"
              disabled={isSubmitting}
              options={slugOptions}
              value={selectedSlug}
              onChange={(val) => setSelectedSlug(String(val ?? ""))}
            />

            {localeOptions.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">اللغة</span>

                  {selectedLocale && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setSelectedLocale("")}
                      className="text-xs underline opacity-75"
                    >
                      كل اللغات
                    </button>
                  )}
                </div>

                <RadioGroup
                  name="cms-snapshot-locale"
                  direction="row"
                  variant="pill"
                  allowDeselect
                  disabled={isSubmitting}
                  options={localeOptions}
                  value={selectedLocale}
                  onChange={(val) =>
                    setSelectedLocale(String(val ?? ""))
                  }
                />
              </div>
            )}

            <div className="flex flex-wrap gap-5 text-sm">
              <Checkbox
                id="cms-snapshot-force"
                checked={force}
                disabled={isSubmitting}
                onChange={(e) => setForce(e.target.checked)}
                label="تجاوز المقارنة (Force)"
              />

              <Checkbox
                id="cms-snapshot-fresh-cache"
                checked={freshCache}
                disabled={isSubmitting}
                onChange={(e) => setFreshCache(e.target.checked)}
                label="تحديث الكاش (Fresh Cache)"
              />
            </div>
          </>
        )}

        {report && (
          <div className="rounded-lg border p-3 text-xs space-y-1.5 bg-black/5">
            <div className="flex flex-wrap gap-4 font-medium">
              <span>Uploaded: {report.uploaded.length}</span>
              <span>Skipped: {report.skipped.length}</span>

              <span className={report.failed.length ? "text-red-500" : ""}>
                Failed: {report.failed.length}
              </span>

              {report.deleted !== undefined && (
                <span>Deleted: {report.deleted.length}</span>
              )}
            </div>

            {report.failed.length > 0 && (
              <div className="text-red-500 break-all">
                Failed keys: {report.failed.join(", ")}
              </div>
            )}

            {report.inactive_slugs &&
              report.inactive_slugs.length > 0 && (
                <div className="text-amber-600 break-all">
                  Inactive pages: {report.inactive_slugs.join(", ")}
                </div>
              )}
          </div>
        )}
      </div>
    </BaseModal>
  );
}