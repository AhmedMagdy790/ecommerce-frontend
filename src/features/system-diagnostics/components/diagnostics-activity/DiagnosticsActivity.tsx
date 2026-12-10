import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock3,
  LoaderCircle,
} from "lucide-react";

import { useLang } from "@/shared/context/LanguageContext";

import type { DiagnosticRun } from "../../model/types/diagnostics.api";

type DiagnosticsActivityProps = {
  runs: DiagnosticRun[];
  isLoading?: boolean;
};

const statusConfig = {
  running: {
    label: {
      en: "Running",
      ar: "جاري الفحص",
    },
    icon: LoaderCircle,
    className:
      "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
    animate: true,
  },
  completed: {
    label: {
      en: "Completed",
      ar: "مكتمل",
    },
    icon: CheckCircle2,
    className:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
    animate: false,
  },
  degraded: {
    label: {
      en: "Degraded",
      ar: "مكتمل مع مشاكل",
    },
    icon: AlertTriangle,
    className:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
    animate: false,
  },
  failed: {
    label: {
      en: "Failed",
      ar: "فشل",
    },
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

  if (
    Number.isNaN(start) ||
    Number.isNaN(end) ||
    end < start
  ) {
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
  const { lang } = useLang();
  const isArabic = lang === "ar";
  const locale = isArabic ? "ar-EG" : "en-US";

  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-gray-100 p-5 dark:border-gray-800">
        <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
          <Activity size={21} />
        </div>

        <div>
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            {isArabic
              ? "نشاط عمليات الفحص"
              : "Diagnostics Activity"}
          </h2>

          <p className="text-sm text-gray-500">
            {isArabic
              ? "سجل عمليات فحص النظام."
              : "System diagnostic run history."}
          </p>
        </div>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 p-8 text-sm text-gray-500">
          <LoaderCircle size={18} className="animate-spin" />

          {isArabic
            ? "جاري تحميل سجل الفحص..."
            : "Loading diagnostic activity..."}
        </div>
      ) : runs.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
          <Activity size={28} className="text-gray-300 dark:text-gray-600" />

          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {isArabic
              ? "لا توجد عمليات فحص حتى الآن."
              : "No diagnostic activity yet."}
          </p>

          <p className="text-xs text-gray-400">
            {isArabic
              ? "قم بتشغيل فحص النظام لعرض النتائج هنا."
              : "Run system diagnostics to see activity here."}
          </p>
        </div>
      ) : (
        /* Activity list */
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {runs.map((run) => {
            const config = statusConfig[run.status];
            const StatusIcon = config.icon;

            return (
              <div
                key={run.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                    <Activity size={17} />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {isArabic
                        ? "فحص النظام"
                        : "System Diagnostic"}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock3 size={13} />

                        {formatDate(run.started_at, locale)}
                      </span>

                      <span>
                        {run.completed_at
                          ? isArabic
                            ? `المدة: ${getDuration(
                                run.started_at,
                                run.completed_at,
                                locale
                              )} ثانية`
                            : `Duration: ${getDuration(
                                run.started_at,
                                run.completed_at,
                                locale
                              )} sec`
                          : isArabic
                            ? "لم يكتمل بعد"
                            : "Not completed yet"}
                      </span>
                    </div>

                    <p className="truncate text-[11px] text-gray-400" dir="ltr">
                      {run.id}
                    </p>
                  </div>
                </div>

                <div
                  className={`flex w-fit shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${config.className}`}
                >
                  <StatusIcon
                    size={14}
                    className={
                      config.animate ? "animate-spin" : undefined
                    }
                  />

                  {config.label[isArabic ? "ar" : "en"]}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}