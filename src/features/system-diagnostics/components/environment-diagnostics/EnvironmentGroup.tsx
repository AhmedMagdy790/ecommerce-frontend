import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";

import { useLang } from "@/shared/context/LanguageContext";

import type {
  EnvironmentCheckGroup as EnvironmentCheckGroupType,
  EnvironmentCheckStatus,
} from "../../model/types/diagnostics.api";

type EnvironmentGroupProps = {
  title: string;
  description?: string;
  checks?: EnvironmentCheckGroupType;
};

const statusConfig: Record<
  EnvironmentCheckStatus,
  {
    label: { en: string; ar: string };
    icon: typeof CheckCircle2;
    className: string;
  }
> = {
  passed: {
    label: { en: "Passed", ar: "سليم" },
    icon: CheckCircle2,
    className: "text-emerald-600",
  },
  failed: {
    label: { en: "Failed", ar: "فشل" },
    icon: AlertCircle,
    className: "text-red-600",
  },
  warning: {
    label: { en: "Warning", ar: "تحذير" },
    icon: AlertTriangle,
    className: "text-amber-600",
  },
  missing: {
    label: { en: "Missing", ar: "مفقود" },
    icon: CircleHelp,
    className: "text-red-600",
  },
};

function formatValue(value: string | number | boolean | null): string {
  if (value === null) {
    return "—";
  }

  if (typeof value === "boolean") {
    return value ? "true" : "false";
  }

  return String(value);
}

export default function EnvironmentGroup({
  title,
  description,
  checks,
}: EnvironmentGroupProps) {
  const { lang } = useLang();
  const isArabic = lang === "ar";

  const [isExpanded, setIsExpanded] = useState(true);

  const entries = Object.entries(checks ?? {});
  const failedCount = entries.filter(
    ([, check]) =>
      check.status === "failed" || check.status === "missing"
  ).length;

  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
      <button
        type="button"
        onClick={() => setIsExpanded((previous) => !previous)}
        className="flex w-full items-center justify-between gap-3 p-4 text-start transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
      >
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-xs text-gray-500">
              {description}
            </p>
          )}

          <p className="mt-2 text-xs text-gray-400">
            {entries.length} {isArabic ? "فحص" : "checks"}
            {failedCount > 0 && (
              <span className="ms-2 text-red-600">
                · {failedCount} {isArabic ? "مشكلة" : "issues"}
              </span>
            )}
          </p>
        </div>

        {isExpanded ? (
          <ChevronUp size={18} className="shrink-0 text-gray-400" />
        ) : (
          <ChevronDown size={18} className="shrink-0 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="divide-y divide-gray-100 border-t border-gray-100 dark:divide-gray-800 dark:border-gray-800">
          {entries.length === 0 ? (
            <p className="p-4 text-sm text-gray-400">
              {isArabic
                ? "لا توجد نتائج متاحة."
                : "No check results available."}
            </p>
          ) : (
            entries.map(([key, check]) => {
              const config = statusConfig[check.status];
              const StatusIcon = config.icon;

              return (
                <div key={key} className="space-y-2 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <code
                      dir="ltr"
                      className="break-all text-xs font-medium text-gray-800 dark:text-gray-200"
                    >
                      {key}
                    </code>

                    <span
                      className={`flex items-center gap-1 text-xs font-medium ${config.className}`}
                    >
                      <StatusIcon size={14} />
                      {config.label[isArabic ? "ar" : "en"]}
                    </span>
                  </div>

                  {check.configured !== undefined && (
                    <p className="text-xs text-gray-500">
                      {isArabic ? "تم الإعداد:" : "Configured:"}{" "}
                      {check.configured === null
                        ? isArabic
                          ? "لا ينطبق"
                          : "N/A"
                        : check.configured
                          ? isArabic
                            ? "نعم"
                            : "Yes"
                          : isArabic
                            ? "لا"
                            : "No"}
                    </p>
                  )}

                  {(check.actual !== undefined ||
                    check.expected !== undefined) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {check.actual !== undefined && (
                        <div className="rounded-md bg-gray-50 p-2 dark:bg-gray-800">
                          <p className="text-[11px] text-gray-500">
                            {isArabic ? "القيمة الفعلية" : "Actual value"}
                          </p>

                          <p
                            dir="ltr"
                            className="mt-1 break-all text-xs font-medium text-gray-800 dark:text-gray-200"
                          >
                            {formatValue(check.actual)}
                          </p>
                        </div>
                      )}

                      {check.expected !== undefined && (
                        <div className="rounded-md bg-gray-50 p-2 dark:bg-gray-800">
                          <p className="text-[11px] text-gray-500">
                            {isArabic ? "القيمة المتوقعة" : "Expected value"}
                          </p>

                          <p
                            dir="ltr"
                            className="mt-1 break-all text-xs font-medium text-gray-800 dark:text-gray-200"
                          >
                            {check.expected}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {check.message && (
                    <p className="text-xs leading-relaxed text-gray-500">
                      {check.message}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}