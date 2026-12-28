import React, { forwardRef } from "react";

export interface RadioOption {
  label: string | React.ReactNode;
  value: string | number;
  description?: string | React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
}

interface RadioGroupProps {
  label?: string;
  error?: string;
  options: RadioOption[];
  value?: string | number | null;
  onChange: (value: string | number | "") => void;
  name?: string;
  disabled?: boolean;
  containerClassName?: string;
  optionClassName?: string;
  direction?: "row" | "column";
  variant?: "card" | "minimal" | "pill" | "bordered";
  allowDeselect?: boolean;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      label,
      error,
      options,
      value,
      onChange,
      name = "radio-group",
      disabled = false,
      containerClassName = "",
      optionClassName = "",
      direction = "column",
      variant = "card",
      allowDeselect = true,
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={`flex flex-col gap-2 w-full ${containerClassName}`}
      >
        {label && (
          <span className="text-xs font-semibold text-[var(--color-text-secondary)] px-1">
            {label}
          </span>
        )}

        <div
          role="radiogroup"
          aria-disabled={disabled}
          className={`flex ${
            direction === "row"
              ? "flex-row flex-wrap gap-3"
              : "flex-col gap-3"
          }`}
        >
          {options.map((option) => {
            const isOptionDisabled = disabled || Boolean(option.disabled);
            const isSelected =
              value !== undefined &&
              value !== null &&
              value !== "" &&
              String(value) === String(option.value);

            const inputId = `${name}-${String(option.value)}`;

            let variantStyles = "";

            if (variant === "card") {
              variantStyles = `
                rounded-[var(--radius-lg)] border p-4 items-start
                ${
                  isSelected
                    ? "border-[var(--color-primary)] bg-[var(--color-surface)] shadow-[0_0_15px_rgb(var(--color-primary-rgb)/0.08)]"
                    : "border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-primary)]/50"
                }
              `;
            } else if (variant === "minimal") {
              variantStyles = `
                rounded-[var(--radius-md)] p-3 items-center border border-transparent
                ${
                  isSelected
                    ? "bg-[var(--color-surface)] text-[var(--color-primary)] font-medium"
                    : "hover:bg-[var(--color-surface)]/50 text-[var(--color-text-primary)]"
                }
              `;
            } else if (variant === "pill") {
              variantStyles = `
                rounded-full px-5 py-2.5 border items-center justify-center transition-all
                ${
                  isSelected
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-md"
                    : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] hover:border-[var(--color-primary)]/50"
                }
              `;
            } else if (variant === "bordered") {
              variantStyles = `
                rounded-[var(--radius-lg)] border-2 p-4 items-center
                ${
                  isSelected
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
                    : "border-[var(--color-border)] bg-transparent hover:border-[var(--color-text-muted)]"
                }
              `;
            }

            const handleSelect = () => {
              if (isOptionDisabled) return;

              if (allowDeselect && isSelected) {
                onChange("");
                return;
              }

              onChange(option.value);
            };

            if (variant === "pill") {
              return (
                <button
                  key={String(option.value)}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isOptionDisabled}
                  onClick={handleSelect}
                  className={`
                    relative flex gap-3 transition-all duration-[var(--duration-fast)]
                    ${isOptionDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                    ${variantStyles}
                    ${optionClassName}
                  `}
                >
                  <div className="flex-1 flex items-center gap-3">
                    {option.icon && (
                      <div className="flex-shrink-0 text-current">
                        {option.icon}
                      </div>
                    )}
                    <span
                      className={`text-sm ${
                        isSelected
                          ? "font-semibold text-white"
                          : "font-medium text-[var(--color-text-primary)]"
                      }`}
                    >
                      {option.label}
                    </span>
                  </div>
                </button>
              );
            }

            return (
              <label
                key={String(option.value)}
                htmlFor={inputId}
                onClick={(event) => {
                  if (isOptionDisabled) {
                    event.preventDefault();
                    return;
                  }

                  if (allowDeselect && isSelected) {
                    event.preventDefault();
                    onChange("");
                  }
                }}
                className={`
                  relative flex gap-3 transition-all duration-[var(--duration-fast)]
                  ${isOptionDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                  ${variantStyles}
                  ${optionClassName}
                `}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={name}
                  value={String(option.value)}
                  checked={isSelected}
                  disabled={isOptionDisabled}
                  onChange={() => {
                    if (!isSelected) {
                      onChange(option.value);
                    }
                  }}
                  className="mt-1 h-4 w-4 accent-[var(--color-primary)] cursor-pointer disabled:cursor-not-allowed"
                />

                <div className="flex-1 flex items-center gap-3">
                  {option.icon && (
                    <div className="flex-shrink-0 text-[var(--color-primary)]">
                      {option.icon}
                    </div>
                  )}

                  <div className="flex-1 flex flex-col">
                    <span className="text-sm font-medium text-[var(--color-text-primary)]">
                      {option.label}
                    </span>

                    {option.description && (
                      <span className="text-xs text-[var(--color-text-muted)] mt-0.5">
                        {option.description}
                      </span>
                    )}
                  </div>
                </div>
              </label>
            );
          })}
        </div>

        {error && (
          <span className="text-xs text-[var(--color-error)] font-medium px-1">
            {error}
          </span>
        )}
      </div>
    );
  }
);

RadioGroup.displayName = "RadioGroup";