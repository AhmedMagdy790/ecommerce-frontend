import type { LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import DiagnosticStatus from "../shared/DiagnosticStatus";

import type {
  DiagnosticCheck,
} from "../../model/types/diagnostics.api";

interface DiagnosticServiceCardProps {
  name: string;
  description: string;
  icon: LucideIcon;
  check?: DiagnosticCheck;
}

export default function DiagnosticServiceCard({
  name,
  description,
  icon: Icon,
  check,
}: DiagnosticServiceCardProps) {
  const { t } = useTranslation("diagnostics");

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-shadow hover:shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
            <Icon size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-[var(--text-primary)]">
              {name}
            </h3>

            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {description}
            </p>
          </div>
        </div>

        <DiagnosticStatus status={check?.status} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
        <span>
          {check?.checked_at
            ? new Date(check.checked_at).toLocaleString()
            : t("neverChecked")}
        </span>

        {check?.message && (
          <span className="max-w-[55%] truncate text-end">
            {check.message}
          </span>
        )}
      </div>
    </div>
  );
}