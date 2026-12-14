import React from "react";
import type { LucideIcon } from "lucide-react";

export interface PageHeaderAction {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger";
  active?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}

interface PageHeaderProps {
  title: string;
  icon?: LucideIcon;
  actions?: PageHeaderAction[];
  iconOnlyOnMobile?: boolean;
}

const variantClasses: Record<NonNullable<PageHeaderAction["variant"]>, string> = {
  primary:
    "bg-[var(--brand-primary)] text-[var(--text-inverse)] border-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)]",
  secondary:
    "bg-[var(--surface-secondary)] text-[var(--text-primary)] border-[var(--border)] hover:bg-[var(--surface-hover)]",
  outline:
    "bg-[var(--background)] text-[var(--text-primary)] border-[var(--border)] hover:bg-[var(--surface)]",
  danger:
    "bg-[var(--error-bg)] text-[var(--error)] border-[var(--error)]/30 hover:opacity-90",
};

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  icon: Icon,
  actions = [],
  iconOnlyOnMobile = true,
}) => {
  const visibleActions = actions.filter((action) => !action.hidden);

  return (
    <header className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        {Icon && (
          <div className="p-2 rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] border border-[var(--border)] shrink-0">
            <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
        )}

        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-[var(--text-primary)] truncate">
          {title}
        </h1>
      </div>

      {visibleActions.length > 0 && (
        <div className="flex items-center gap-2 shrink-0">
          {visibleActions.map((action) => {
            const ActionIcon = action.icon;
            const styleClass =
              variantClasses[action.variant ?? "secondary"];

            return (
              <button
                key={action.id}
                type="button"
                onClick={action.onClick}
                disabled={action.disabled}
                title={action.label}
                aria-label={action.label}
                aria-pressed={action.active}
                className={`
                  inline-flex items-center justify-center gap-2
                  h-10 rounded-xl border text-xs sm:text-sm font-semibold
                  transition-all duration-150
                  ${iconOnlyOnMobile ? "w-10 sm:w-auto sm:px-3.5" : "px-3.5"}
                  ${action.active ? "ring-2 ring-[var(--brand-primary)]" : ""}
                  ${styleClass}
                `}
              >
                <ActionIcon className="w-4 h-4 shrink-0" />
                <span className={iconOnlyOnMobile ? "hidden sm:inline" : ""}>
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};