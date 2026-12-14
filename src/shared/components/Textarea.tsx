import {
  type TextareaHTMLAttributes,
  forwardRef,
} from "react";

import { cn } from "@/shared/utils/cn";

interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  containerClassName?: string;
  resize?: "none" | "vertical" | "both";
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      containerClassName,
      className,
      resize = "vertical",
      id,
      name,
      disabled,
      required,
      ...props
    },
    ref,
  ) => {
    const textareaId = id ?? name;
    const errorId = textareaId ? `${textareaId}-error` : undefined;

    const resizeClasses = {
      none: "resize-none",
      vertical: "resize-y",
      both: "resize",
    };

    return (
      <div className={cn("flex w-full flex-col gap-2", containerClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="
              px-1 text-sm font-medium
              text-[var(--text-secondary)]
            "
          >
            {label}

            {required && (
              <span
                aria-hidden="true"
                className="ms-1 text-[var(--error)]"
              >
                *
              </span>
            )}
          </label>
        )}

        <div className="group relative">
          <textarea
            ref={ref}
            id={textareaId}
            name={name}
            disabled={disabled}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              `
                min-h-[120px] w-full
                rounded-[var(--radius-md)]
                border bg-[var(--input-bg)]
                p-4 text-sm leading-6
                text-[var(--text-primary)]
                placeholder:text-[var(--text-muted)]
                outline-none
                transition-all duration-150
                disabled:cursor-not-allowed
                disabled:bg-[var(--surface-secondary)]
                disabled:opacity-60
                focus:ring-2
                scrollbar-thin
                scrollbar-thumb-[var(--border)]
                scrollbar-track-transparent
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
              resizeClasses[resize],
              className,
            )}
            {...props}
          />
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

Textarea.displayName = "Textarea";