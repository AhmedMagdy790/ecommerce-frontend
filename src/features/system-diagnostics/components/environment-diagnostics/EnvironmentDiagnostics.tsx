import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import EnvironmentGroup from "./EnvironmentGroup";

import type {
  EnvironmentCheck,
  EnvironmentChecks,
  EnvironmentCheckStatus,
} from "../../model/types/diagnostics.api";

type EnvironmentDiagnosticsProps = {
  checks?: EnvironmentChecks;
  isLoading?: boolean;
};

const groupConfig = [
  {
    key: "application",
    titleKey: "environment.groups.application.title",
    descriptionKey: "environment.groups.application.description",
  },
  {
    key: "database",
    titleKey: "environment.groups.database.title",
    descriptionKey: "environment.groups.database.description",
  },
  {
    key: "cache",
    titleKey: "environment.groups.cache.title",
    descriptionKey: "environment.groups.cache.description",
  },
  {
    key: "queue",
    titleKey: "environment.groups.queue.title",
    descriptionKey: "environment.groups.queue.description",
  },
  {
    key: "reverb",
    titleKey: "environment.groups.reverb.title",
    descriptionKey: "environment.groups.reverb.description",
  },
] as const;

const getEnvironmentResults = (
  checks?: EnvironmentChecks
): EnvironmentCheck[] =>
  groupConfig.flatMap(({ key }) =>
    Object.values(checks?.[key] ?? {})
  );

const getOverallStatus = (
  checks?: EnvironmentChecks
): EnvironmentCheckStatus | "pending" => {
  const results = getEnvironmentResults(checks);

  if (!results.length) return "pending";

  if (results.some((check) => check.status === "failed")) {
    return "failed";
  }

  if (results.some((check) => check.status === "missing")) {
    return "missing";
  }

  if (results.some((check) => check.status === "warning")) {
    return "warning";
  }

  return "passed";
};

const statusConfig = {
  passed: {
    labelKey: "environment.status.passed",
    icon: CheckCircle2,
    className: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30",
  },
  failed: {
    labelKey: "environment.status.failed",
    icon: AlertCircle,
    className: "text-red-600 bg-red-50 dark:bg-red-950/30",
  },
  warning: {
    labelKey: "environment.status.warning",
    icon: CircleHelp,
    className: "text-amber-600 bg-amber-50 dark:bg-amber-950/30",
  },
  missing: {
    labelKey: "environment.status.missing",
    icon: AlertCircle,
    className: "text-red-600 bg-red-50 dark:bg-red-950/30",
  },
  pending: {
    labelKey: "environment.status.pending",
    icon: CircleHelp,
    className: "text-[var(--text-muted)] bg-[var(--surface-secondary)]",
  },
} as const;

export default function EnvironmentDiagnostics({
  checks,
  isLoading = false,
}: EnvironmentDiagnosticsProps) {
  const { t } = useTranslation("diagnostics");

  const overallStatus = isLoading
    ? "pending"
    : getOverallStatus(checks);

  const currentStatus = statusConfig[overallStatus];
  const StatusIcon = currentStatus.icon;

  const results = getEnvironmentResults(checks);
  const totalChecks = results.length;
  const failedChecks = results.filter(
    (check) => check.status === "failed" || check.status === "missing"
  ).length;

  return (
    <section className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-[var(--text-primary)]">
              {t("environment.title")}
            </h2>

            <p className="text-sm text-[var(--text-secondary)]">
              {t("environment.subtitle")}
            </p>
          </div>
        </div>

        <div
          className={`flex w-fit items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${currentStatus.className}`}
        >
          {isLoading ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <StatusIcon size={16} />
          )}

          {isLoading
            ? t("environment.checking")
            : t(currentStatus.labelKey)}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 border-y border-[var(--border)] py-3 text-sm">
        <span className="text-[var(--text-secondary)]">
          {t("environment.totalChecks")}{" "}
          <strong className="text-[var(--text-primary)]">
            {totalChecks}
          </strong>
        </span>

        <span className="text-[var(--text-secondary)]">
          {t("environment.errors")}{" "}
          <strong className="text-red-600 dark:text-red-400">
            {failedChecks}
          </strong>
        </span>
      </div>

      {isLoading && !checks ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--text-muted)]">
          <LoaderCircle size={18} className="animate-spin" />
          {t("environment.loadingConfig")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {groupConfig.map((group) => (
            <EnvironmentGroup
              key={group.key}
              title={t(group.titleKey)}
              description={t(group.descriptionKey)}
              checks={checks?.[group.key] ?? undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}