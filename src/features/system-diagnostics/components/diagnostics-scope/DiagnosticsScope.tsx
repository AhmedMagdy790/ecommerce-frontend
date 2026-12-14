import {
  CheckCircle2,
  Info,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useTranslation } from "react-i18next";

const INCLUDED_KEYS = [
  "scope.included.application",
  "scope.included.database",
  "scope.included.cache",
  "scope.included.queue",
  "scope.included.reverb",
  "scope.included.ack",
] as const;

const EXCLUDED_KEYS = [
  "scope.excluded.orders",
  "scope.excluded.notifications",
  "scope.excluded.payments",
  "scope.excluded.shipping",
] as const;

export default function DiagnosticsScope() {
  const { t } = useTranslation("diagnostics");

  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="mb-5 flex items-center gap-2">
        <Info size={19} className="text-[var(--brand-primary)]" />

        <h2 className="font-semibold text-[var(--text-primary)]">
          {t("scope.title")}
        </h2>
      </div>

      <div className="space-y-5">
        {/* Included */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={17} className="text-emerald-600 dark:text-emerald-400" />

            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t("scope.includedTitle")}
            </h3>
          </div>

          <ul className="space-y-2">
            {INCLUDED_KEYS.map((key) => {
              const label = t(key);

              return (
                <li
                  key={key}
                  className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-[var(--border)]" />

        {/* Excluded */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Info size={17} className="text-[var(--text-muted)]" />

            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {t("scope.excludedTitle")}
            </h3>
          </div>

          <ul className="space-y-2">
            {EXCLUDED_KEYS.map((key) => {
              const label = t(key);

              return (
                <li
                  key={key}
                  className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                >
                  <XCircle
                    size={16}
                    className="mt-0.5 shrink-0 text-[var(--text-muted)]"
                  />
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <p className="mt-5 rounded-lg bg-[var(--surface-secondary)] p-3 text-xs leading-5 text-[var(--text-secondary)]">
        {t("scope.note")}
      </p>
    </section>
  );
}