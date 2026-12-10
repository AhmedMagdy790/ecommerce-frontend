import type { LucideIcon } from "lucide-react";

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
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 transition-shadow hover:shadow-sm dark:border-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            <Icon size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {name}
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {description}
            </p>
          </div>
        </div>

        <DiagnosticStatus status={check?.status} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
        <span>
          {check?.checked_at
            ? new Date(check.checked_at).toLocaleString()
            : "Never checked"}
        </span>

        {check?.message && (
          <span className="max-w-[55%] truncate text-right">
            {check.message}
          </span>
        )}
      </div>
    </div>
  );
}