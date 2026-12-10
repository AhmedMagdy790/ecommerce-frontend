import {
  Activity,
  Database,
  Radio,
  Server,
  Workflow,
} from "lucide-react";

import { useLang } from "@/shared/context/LanguageContext";

import DiagnosticServiceCard from "./DiagnosticServiceCard";

import type {
  DiagnosticChecks,
} from "../../model/types/diagnostics.api";

interface DiagnosticsOverviewProps {
  checks?: DiagnosticChecks;
  isLoading?: boolean;
}

export default function DiagnosticsOverview({
  checks,
  isLoading = false,
}: DiagnosticsOverviewProps) {
  const { lang } = useLang();

  const isArabic = lang === "ar";

  const services = [
    {
      key: "application" as const,
      name: "Application",
      nameAr: "التطبيق",
      description: "Checks application availability and execution.",
      descriptionAr: "التحقق من توفر التطبيق وسلامة تنفيذه.",
      icon: Activity,
    },
    {
      key: "database" as const,
      name: "Database",
      nameAr: "قاعدة البيانات",
      description: "Checks database connectivity.",
      descriptionAr: "التحقق من الاتصال بقاعدة البيانات.",
      icon: Database,
    },
    {
      key: "cache" as const,
      name: "Cache",
      nameAr: "التخزين المؤقت",
      description: "Verifies cache read and write operations.",
      descriptionAr: "التحقق من عمليات القراءة والكتابة في التخزين المؤقت.",
      icon: Server,
    },
    {
      key: "queue" as const,
      name: "Queue Worker",
      nameAr: "معالج المهام",
      description: "Verifies background job execution.",
      descriptionAr: "التحقق من تنفيذ المهام في الخلفية.",
      icon: Workflow,
    },
    {
      key: "reverb" as const,
      name: "Reverb",
      nameAr: "الاتصال الفوري",
      description: "Checks real-time event broadcasting and delivery.",
      descriptionAr: "التحقق من إرسال واستقبال الأحداث الفورية.",
      icon: Radio,
    },
  ];

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isArabic ? "حالة الخدمات" : "Service Health"}
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {isArabic
              ? "حالة المكونات الأساسية للنظام."
              : "Health status of the system's core components."}
          </p>
        </div>

        {isLoading && (
          <span className="text-xs text-gray-500">
            {isArabic ? "جاري التحميل..." : "Loading..."}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <DiagnosticServiceCard
            key={service.key}
            name={isArabic ? service.nameAr : service.name}
            description={
              isArabic
                ? service.descriptionAr
                : service.description
            }
            icon={service.icon}
            check={checks?.[service.key]}
          />
        ))}
      </div>
    </section>
  );
}