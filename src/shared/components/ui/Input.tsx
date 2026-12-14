import React, {
  type InputHTMLAttributes,
  forwardRef,
} from "react";

import { cn } from "@/shared/utils/cn";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  endAdornment?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      icon,
      endAdornment,
      containerClassName,
      className,
      id,
      name,
      required,
      disabled,
      ...props
    },
    ref,
  ) => {
    const inputId = id ?? name;
    const errorId = inputId ? `${inputId}-error` : undefined;

    return (
      <div className={cn("flex w-full flex-col gap-2", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="
              px-1 text-sm font-medium
              text-[var(--text-secondary)]
            "
          >
            {label}

            {required && (
              <span
                aria-hidden="true"
                className="ms-1 text-[var(--color-error)]"
              >
                *
              </span>
            )}
          </label>
        )}

        <div className="group relative">
          {icon && (
            <div
              aria-hidden="true"
              className="
                pointer-events-none absolute start-3 top-1/2 z-10
                flex -translate-y-1/2 items-center justify-center
                text-[var(--text-muted)]
                transition-colors duration-150
                group-focus-within:text-[var(--brand-primary)]
              "
            >
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            name={name}
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              `
                h-11 w-full rounded-[var(--radius-md)]
                border bg-[var(--input-bg)]
                text-sm text-[var(--text-primary)]
                placeholder:text-[var(--text-muted)]
                outline-none
                transition-all duration-150
                focus:ring-2
                disabled:cursor-not-allowed
                disabled:bg-[var(--surface-secondary)]
                disabled:opacity-60
              `,
              error
                ? `
                    border-[var(--error)]
                    focus:border-[var(--error)]
                    focus:ring-[var(--error)]/15
                  `
                : `
                    border-[var(--input-border)]
                    hover:border-[var(--border-hover)]
                    focus:border-[var(--input-focus)]
                    focus:ring-[var(--input-focus)]/15
                  `,
              icon ? "ps-10" : "ps-4",
              endAdornment ? "pe-12" : "pe-4",
              className,
            )}
            {...props}
          />

          {endAdornment && (
            <div
              className="
                absolute inset-y-0 end-2 z-10
                flex items-center justify-center
              "
            >
              {endAdornment}
            </div>
          )}
        </div>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="
              px-1 text-xs font-medium
              text-[var(--error)]
            "
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";