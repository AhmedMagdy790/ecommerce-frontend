import {
  AlertCircle,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useLang } from "@/shared/context/LanguageContext";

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
    title: {
      en: "Application",
      ar: "التطبيق",
    },
    description: {
      en: "Application environment and core configuration.",
      ar: "إعدادات التطبيق والبيئة الأساسية.",
    },
  },
  {
    key: "database",
    title: {
      en: "Database",
      ar: "قاعدة البيانات",
    },
    description: {
      en: "Database connection configuration.",
      ar: "إعدادات الاتصال بقاعدة البيانات.",
    },
  },
  {
    key: "cache",
    title: {
      en: "Cache",
      ar: "التخزين المؤقت",
    },
    description: {
      en: "Cache driver and configuration.",
      ar: "إعدادات التخزين المؤقت.",
    },
  },
  {
    key: "queue",
    title: {
      en: "Queue",
      ar: "قائمة المهام",
    },
    description: {
      en: "Queue connection and worker configuration.",
      ar: "إعدادات اتصال المهام والـ Worker.",
    },
  },
  {
    key: "reverb",
    title: {
      en: "Reverb",
      ar: "الاتصال الفوري",
    },
    description: {
      en: "Broadcasting and WebSocket configuration.",
      ar: "إعدادات البث والاتصال الفوري.",
    },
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
    label: {
      en: "Configuration Valid",
      ar: "الإعدادات سليمة",
    },
    icon: CheckCircle2,
    className: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30",
  },
  failed: {
    label: {
      en: "Configuration Errors",
      ar: "توجد أخطاء في الإعدادات",
    },
    icon: AlertCircle,
    className: "text-red-600 bg-red-50 dark:bg-red-950/30",
  },
  warning: {
    label: {
      en: "Warnings Detected",
      ar: "توجد تحذيرات",
    },
    icon: CircleHelp,
    className: "text-amber-600 bg-amber-50 dark:bg-amber-950/30",
  },
  missing: {
    label: {
      en: "Missing Variables",
      ar: "متغيرات مفقودة",
    },
    icon: AlertCircle,
    className: "text-red-600 bg-red-50 dark:bg-red-950/30",
  },
  pending: {
    label: {
      en: "Waiting for Results",
      ar: "في انتظار نتائج الفحص",
    },
    icon: CircleHelp,
    className: "text-gray-500 bg-gray-100 dark:bg-gray-800",
  },
};

export default function EnvironmentDiagnostics({
  checks,
  isLoading = false,
}: EnvironmentDiagnosticsProps) {
  const { lang } = useLang();
  const isArabic = lang === "ar";

  const overallStatus = isLoading
    ? "pending"
    : getOverallStatus(checks);

  const currentStatus = statusConfig[overallStatus];
  const StatusIcon = currentStatus.icon;

  const results = getEnvironmentResults(checks);
  const totalChecks = results.length;
  const failedChecks = results
    .filter((check) =>
      check.status === "failed" || check.status === "missing"
    ).length;

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              {isArabic
                ? "فحص متغيرات البيئة"
                : "Environment Diagnostics"}
            </h2>

            <p className="text-sm text-gray-500">
              {isArabic
                ? "التحقق من صحة الإعدادات وتوافقها."
                : "Validate environment variables and configuration consistency."}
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
            ? isArabic
              ? "جاري الفحص..."
              : "Checking..."
            : currentStatus.label[isArabic ? "ar" : "en"]}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 border-y border-gray-100 py-3 text-sm dark:border-gray-800">
        <span className="text-gray-500">
          {isArabic ? "إجمالي الفحوصات:" : "Total checks:"}{" "}
          <strong className="text-gray-900 dark:text-gray-100">
            {totalChecks}
          </strong>
        </span>

        <span className="text-gray-500">
          {isArabic ? "الأخطاء:" : "Errors:"}{" "}
          <strong className="text-red-600">
            {failedChecks}
          </strong>
        </span>
      </div>

      {isLoading && !checks ? (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-500">
          <LoaderCircle size={18} className="animate-spin" />
          {isArabic
            ? "جاري تحميل إعدادات البيئة..."
            : "Loading environment configuration..."}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {groupConfig.map((group) => (
            <EnvironmentGroup
              key={group.key}
              title={group.title[isArabic ? "ar" : "en"]}
              description={group.description[isArabic ? "ar" : "en"]}
              checks={checks?.[group.key] ?? undefined}
            />
          ))}
        </div>
      )}
    </section>
  );
}