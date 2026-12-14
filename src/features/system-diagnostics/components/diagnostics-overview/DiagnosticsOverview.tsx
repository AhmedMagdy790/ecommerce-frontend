import {
  Activity,
  Database,
  Radio,
  Server,
  Workflow,
} from "lucide-react";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("diagnostics");

  const services = [
    {
      key: "application" as const,
      nameKey: "services.application.name",
      descriptionKey: "services.application.description",
      icon: Activity,
    },
    {
      key: "database" as const,
      nameKey: "services.database.name",
      descriptionKey: "services.database.description",
      icon: Database,
    },
    {
      key: "cache" as const,
      nameKey: "services.cache.name",
      descriptionKey: "services.cache.description",
      icon: Server,
    },
    {
      key: "queue" as const,
      nameKey: "services.queue.name",
      descriptionKey: "services.queue.description",
      icon: Workflow,
    },
    {
      key: "reverb" as const,
      nameKey: "services.reverb.name",
      descriptionKey: "services.reverb.description",
      icon: Radio,
    },
  ];

  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            {t("overviewTitle")}
          </h2>

          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t("overviewSubtitle")}
          </p>
        </div>

        {isLoading && (
          <span className="text-xs text-[var(--text-muted)]">
            {t("loading")}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service) => (
          <DiagnosticServiceCard
            key={service.key}
            name={t(service.nameKey)}
            description={t(service.descriptionKey)}
            icon={service.icon}
            check={checks?.[service.key]}
          />
        ))}
      </div>
    </section>
  );
}