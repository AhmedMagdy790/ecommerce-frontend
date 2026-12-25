import { useMemo, useState } from "react";
import { RefreshCwIcon, RotateCcwIcon, UploadCloudIcon } from "lucide-react";
import BaseModal from "@/shared/components/BaseModal";
import { Button } from "@/shared/components/Button";
import type {
  CmsSnapshotOptionsResponse,
  CmsSnapshotPayload,
  CmsSnapshotReport,
} from "../../api/page.service";
import CustomSelect from "@/shared/components/CustomSelect";

interface CmsSnapshotsModalProps {
  isOpen: boolean;
  onClose: () => void;
  options: CmsSnapshotOptionsResponse | null;
  isLoadingOptions: boolean;
  isSubmitting: boolean;
  error?: unknown;
  report: CmsSnapshotReport | null;
  onRefetchOptions?: () => void;
  onSync: (payload?: CmsSnapshotPayload) => Promise<CmsSnapshotReport>;
  onPublishPage: (params: {
    slug: string;
    payload?: Omit<CmsSnapshotPayload, "slugs">;
  }) => Promise<CmsSnapshotReport>;
}

export function CmsSnapshotsModal({
  isOpen,
  onClose,
  options,
  isLoadingOptions,
  isSubmitting,
  error,
  report,
  onRefetchOptions,
  onSync,
  onPublishPage,
}: CmsSnapshotsModalProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [selectedLocales, setSelectedLocales] = useState<string[]>([]);
  const [force, setForce] = useState(false);
  const [freshCache, setFreshCache] = useState(true);

  const handleClose = () => {
    if (isSubmitting) return;
    setSelectedSlug("");
    setSelectedLocales([]);
    setForce(false);
    setFreshCache(true);
    onClose();
  };

  const toggleLocale = (locale: string) => {
    setSelectedLocales((prev) =>
      prev.includes(locale) ? prev.filter((l) => l !== locale) : [...prev, locale]
    );
  };

  const handleSyncClick = async () => {
    await onSync({
      slugs: selectedSlug ? [selectedSlug] : undefined,
      locales: selectedLocales.length ? selectedLocales : undefined,
      force,
      fresh_cache: freshCache,
    });
  };

  const handlePublishSingleClick = async () => {
    if (!selectedSlug) return;
    await onPublishPage({
      slug: selectedSlug,
      payload: {
        locales: selectedLocales.length ? selectedLocales : undefined,
        force: true,
        fresh_cache: freshCache,
      },
    });
  };

  const slugOptions = useMemo(() => {
    const list =
      options?.slugs.map((item) => ({
        label: `${item.slug} ${item.is_active ? "(نشطة)" : "(غير نشطة)"}`,
        value: item.slug,
      })) ?? [];

    return [{ label: "كل الصفحات", value: "" }, ...list];
  }, [options?.slugs]);

  const errorMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
      ? error
      : null;

  return (
    <BaseModal
      isOpen={isOpen}
      isLoading={isSubmitting}
      closeModal={handleClose}
      title="مزامنة ونشر Snapshots (Cloudflare R2)"
      description="إدارة مزامنة الصفحات وحذف الملفات اليتيمة أو نشر صفحة محددة"
      maxWidth="max-w-xl"
      action={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          {onRefetchOptions ? (
            <Button
              type="button"
              variant="outline"
              disabled={isLoadingOptions || isSubmitting}
              onClick={onRefetchOptions}
              className="flex items-center gap-2"
            >
              <RotateCcwIcon
                className={`w-4 h-4 ${isLoadingOptions ? "animate-spin" : ""}`}
              />
              <span>تحديث القائمة</span>
            </Button>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting || !selectedSlug}
              onClick={handlePublishSingleClick}
              className="flex items-center gap-2"
            >
              <UploadCloudIcon className="w-4 h-4" />
              <span>نشر الصفحة المحددة</span>
            </Button>

            <Button
              type="button"
              disabled={isSubmitting}
              onClick={handleSyncClick}
              className="flex items-center gap-2"
            >
              <RefreshCwIcon
                className={`w-4 h-4 ${isSubmitting ? "animate-spin" : ""}`}
              />
              <span>{isSubmitting ? "جاري المزامنة..." : "مزامنة R2 (Sync)"}</span>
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
          <p className="text-sm opacity-75">جاري تحميل الخيارات...</p>
        ) : (
          <>
            <CustomSelect
              label="الصفحة (اختياري للمزامنة الكاملة، مطلوب للنشر الفردي)"
              placeholder="اختر الصفحة..."
              disabled={isSubmitting}
              options={slugOptions}
              value={selectedSlug || ""}
              onChange={(val) => setSelectedSlug(String(val ?? ""))}
            />

            {options?.locales?.length ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">اللغات</span>
                  {selectedLocales.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedLocales([])}
                      className="text-xs underline opacity-75"
                    >
                      مسح التحديد
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {options.locales.map((locale) => {
                    const active = selectedLocales.includes(locale);
                    return (
                      <button
                        key={locale}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => toggleLocale(locale)}
                        className={`px-3 py-1 rounded-md text-sm border transition-colors ${
                          active
                            ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                            : "hover:bg-black/5"
                        }`}
                      >
                        {locale}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-5 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={force}
                  disabled={isSubmitting}
                  onChange={(e) => setForce(e.target.checked)}
                />
                <span>تجاوز المقارنة (Force)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={freshCache}
                  disabled={isSubmitting}
                  onChange={(e) => setFreshCache(e.target.checked)}
                />
                <span>تحديث الكاش (Fresh Cache)</span>
              </label>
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
              {report.deleted && <span>Deleted: {report.deleted.length}</span>}
            </div>

            {report.failed.length > 0 && (
              <div className="text-red-500 break-all">
                Failed keys: {report.failed.join(", ")}
              </div>
            )}
          </div>
        )}
      </div>
    </BaseModal>
  );
}