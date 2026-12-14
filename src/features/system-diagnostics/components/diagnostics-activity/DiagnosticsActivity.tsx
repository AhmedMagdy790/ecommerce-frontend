import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock3,
  LoaderCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import type { DiagnosticRun } from "../../model/types/diagnostics.api";

type DiagnosticsActivityProps = {
  runs: DiagnosticRun[];
  isLoading?: boolean;
};

const statusConfig = {
  running: {
    labelKey: "activity.status.running",
    icon: LoaderCircle,
    className:
      "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
    animate: true,
  },
  completed: {
    labelKey: "activity.status.completed",
    icon: CheckCircle2,
    className:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
    animate: false,
  },
  degraded: {
    labelKey: "activity.status.degraded",
    icon: AlertTriangle,
    className:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
    animate: false,
  },
  failed: {
    labelKey: "activity.status.failed",
    icon: AlertCircle,
    className:
      "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
    animate: false,
  },
} as const;

function formatDate(date: string, locale: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function getDuration(
  startedAt: string,
  completedAt: string | null,
  locale: string
): string {
  if (!completedAt) {
    return "—";
  }

  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();

  if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
    return "—";
  }

  const seconds = Math.round((end - start) / 1000);

  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
  }).format(seconds);
}

export default function DiagnosticsActivity({
  runs,
  isLoading = false,
}: DiagnosticsActivityProps) {
  const { t, i18n } = useTranslation("diagnostics");
  const isArabic = i18n.language?.startsWith("ar");
  const locale = isArabic ? "ar-EG" : "en-US";

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-[var(--border)] p-5">
        <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
          <Activity size={21} />
        </div>

        <div>
          <h2 className="font-semibold text-[var(--text-primary)]">
            {t("activity.title")}
          </h2>

          <p className="text-sm text-[var(--text-secondary)]">
            {t("activity.subtitle")}
          </p>
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 p-8 text-sm text-[var(--text-muted)]">
          <LoaderCircle size={18} className="animate-spin" />

          {t("activity.loading")}
        </div>
      ) : runs.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
          <Activity size={28} className="text-[var(--text-muted)] opacity-60" />

          <p className="text-sm font-medium text-[var(--text-primary)]">
            {t("activity.emptyTitle")}
          </p>

          <p className="text-xs text-[var(--text-muted)]">
            {t("activity.emptyDescription")}
          </p>
        </div>
      ) : (
        /* Activity list */
        <div className="divide-y divide-[var(--border)]">
          {runs.map((run) => {
            const config = statusConfig[run.status];
            const StatusIcon = config.icon;

            return (
              <div
                key={run.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
                    <Activity size={17} />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm font-medium text-[var(--text-primary)]">
                      {t("activity.runTitle")}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                      <span className="flex items-center gap-1">
                        <Clock3 size={13} />

                        {formatDate(run.started_at, locale)}
                      </span>

                      <span>
                        {run.completed_at
                          ? t("activity.duration", {
                              seconds: getDuration(
                                run.started_at,
                                run.completed_at,
                                locale
                              ),
                            })
                          : t("activity.notCompleted")}
                      </span>
                    </div>

                    <p
                      className="truncate text-[11px] text-[var(--text-muted)]"
                      dir="ltr"
                    >
                      {run.id}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex w-fit shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${config.className}`}
                >
                  <StatusIcon
                    size={14}
                    className={config.animate ? "animate-spin" : undefined}
                  />

                  {t(config.labelKey)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}