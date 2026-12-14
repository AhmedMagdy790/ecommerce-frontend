import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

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
    labelKey: string;
    icon: typeof CheckCircle2;
    className: string;
  }
> = {
  passed: {
    labelKey: "environment.group.status.passed",
    icon: CheckCircle2,
    className: "text-emerald-600 dark:text-emerald-400",
  },
  failed: {
    labelKey: "environment.group.status.failed",
    icon: AlertCircle,
    className: "text-red-600 dark:text-red-400",
  },
  warning: {
    labelKey: "environment.group.status.warning",
    icon: AlertTriangle,
    className: "text-amber-600 dark:text-amber-400",
  },
  missing: {
    labelKey: "environment.group.status.missing",
    icon: CircleHelp,
    className: "text-red-600 dark:text-red-400",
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
  const { t } = useTranslation("diagnostics");

  const [isExpanded, setIsExpanded] = useState(true);

  const entries = Object.entries(checks ?? {});
  const failedCount = entries.filter(
    ([, check]) => check.status === "failed" || check.status === "missing"
  ).length;

  return (
    <section className="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      <button
        type="button"
        onClick={() => setIsExpanded((previous) => !previous)}
        className="flex w-full items-center justify-between gap-3 p-4 text-start transition-colors hover:bg-[var(--surface-hover)]"
      >
        <div className="min-w-0">
          <h3 className="font-semibold text-[var(--text-primary)]">
            {title}
          </h3>

          {description && (
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {description}
            </p>
          )}

          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {t("environment.group.checksCount", { count: entries.length })}
            {failedCount > 0 && (
              <span className="ms-2 text-red-600 dark:text-red-400">
                · {t("environment.group.issuesCount", { count: failedCount })}
              </span>
            )}
          </p>
        </div>

        {isExpanded ? (
          <ChevronUp size={18} className="shrink-0 text-[var(--text-muted)]" />
        ) : (
          <ChevronDown size={18} className="shrink-0 text-[var(--text-muted)]" />
        )}
      </button>

      {isExpanded && (
        <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
          {entries.length === 0 ? (
            <p className="p-4 text-sm text-[var(--text-muted)]">
              {t("environment.group.noResults")}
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
                      className="break-all text-xs font-medium text-[var(--text-primary)]"
                    >
                      {key}
                    </code>

                    <span
                      className={`flex items-center gap-1 text-xs font-medium ${config.className}`}
                    >
                      <StatusIcon size={14} />
                      {t(config.labelKey)}
                    </span>
                  </div>

                  {check.configured !== undefined && (
                    <p className="text-xs text-[var(--text-secondary)]">
                      {t("environment.group.configured")}{" "}
                      {check.configured === null
                        ? t("environment.group.notApplicable")
                        : check.configured
                          ? t("environment.group.yes")
                          : t("environment.group.no")}
                    </p>
                  )}

                  {(check.actual !== undefined ||
                    check.expected !== undefined) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {check.actual !== undefined && (
                        <div className="rounded-md bg-[var(--surface-secondary)] p-2">
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {t("environment.group.actualValue")}
                          </p>

                          <p
                            dir="ltr"
                            className="mt-1 break-all text-xs font-medium text-[var(--text-primary)]"
                          >
                            {formatValue(check.actual)}
                          </p>
                        </div>
                      )}

                      {check.expected !== undefined && (
                        <div className="rounded-md bg-[var(--surface-secondary)] p-2">
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {t("environment.group.expectedValue")}
                          </p>

                          <p
                            dir="ltr"
                            className="mt-1 break-all text-xs font-medium text-[var(--text-primary)]"
                          >
                            {check.expected}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {check.message && (
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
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