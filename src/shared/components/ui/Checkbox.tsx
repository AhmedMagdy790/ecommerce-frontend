import React, { type InputHTMLAttributes, forwardRef } from "react";
import { Check } from "lucide-react";

import { cn } from "@/shared/utils/cn";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      error,
      containerClassName,
      className,
      id,
      name,
      checked,
      disabled,
      required,
      ...props
    },
    ref,
  ) => {
    const inputId = id ?? name;
    const errorId = inputId ? `${inputId}-error` : undefined;

    return (
      <div className={cn("flex flex-col gap-1", containerClassName)}>
        <label
          htmlFor={inputId}
          className={cn(
            "group inline-flex items-start gap-2.5 select-none",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          )}
        >
          <span className="relative mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center">
            <input
              ref={ref}
              id={inputId}
              name={name}
              type="checkbox"
              checked={checked}
              disabled={disabled}
              required={required}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              className={cn(
                "peer sr-only",
                className,
              )}
              {...props}
            />

            <span
              aria-hidden="true"
              className={cn(
                "flex h-4.5 w-4.5 items-center justify-center rounded-[var(--radius-sm)] border transition-all duration-150",
                "bg-[var(--input-bg)] text-white",
                error
                  ? "border-[var(--error)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--error)]/20"
                  : "border-[var(--input-border)] group-hover:border-[var(--border-hover)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--input-focus)]/20",
                "peer-checked:border-[var(--brand-primary)] peer-checked:bg-[var(--brand-primary)]",
              )}
            >
              <Check className="h-3 w-3 stroke-[3] opacity-0 transition-opacity duration-150 peer-checked:opacity-100" />
            </span>
          </span>

          {(label || description) && (
            <span className="flex flex-col gap-0.5">
              {label && (
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  {label}
                  {required && (
                    <span
                      aria-hidden="true"
                      className="ms-1 text-[var(--color-error)]"
                    >
                      *
                    </span>
                  )}
                </span>
              )}
              {description && (
                <span className="text-xs text-[var(--text-muted)]">
                  {description}
                </span>
              )}
            </span>
          )}
        </label>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="px-1 text-xs font-medium text-[var(--error)]"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";