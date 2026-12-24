import { useMemo, useState } from "react";
import { CheckSquare, Search, Square, X } from "lucide-react";

export interface CitySelectOption {
  label: string;
  value: number;
}

interface BulkCitySelectorProps {
  options: CitySelectOption[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
  disabled?: boolean;
  isLoading?: boolean;
  searchPlaceholder?: string;
}

export function BulkCitySelector({
  options,
  selectedIds,
  onChange,
  disabled = false,
  isLoading = false,
  searchPlaceholder = "Search cities...",
}: BulkCitySelectorProps) {
  const [query, setQuery] = useState("");

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const allFilteredSelected =
    filteredOptions.length > 0 &&
    filteredOptions.every((opt) => selectedSet.has(opt.value));

  const toggleCity = (cityId: number) => {
    if (disabled) return;
    if (selectedSet.has(cityId)) {
      onChange(selectedIds.filter((id) => id !== cityId));
    } else {
      onChange([...selectedIds, cityId]);
    }
  };

  const toggleFiltered = () => {
    if (disabled || filteredOptions.length === 0) return;
    const filteredIds = filteredOptions.map((opt) => opt.value);

    if (allFilteredSelected) {
      const removeSet = new Set(filteredIds);
      onChange(selectedIds.filter((id) => !removeSet.has(id)));
    } else {
      onChange(Array.from(new Set([...selectedIds, ...filteredIds])));
    }
  };

  return (
    <div className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)]/30 p-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--color-text-secondary)]"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={disabled || isLoading}
            placeholder={searchPlaceholder}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] py-1.5 pr-3 pl-9 text-sm outline-none focus:border-[var(--color-primary)]"
          />
        </div>

        <button
          type="button"
          disabled={disabled || isLoading || filteredOptions.length === 0}
          onClick={toggleFiltered}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--color-surface)] disabled:opacity-50"
        >
          {allFilteredSelected ? <Square size={14} /> : <CheckSquare size={14} />}
          <span>{allFilteredSelected ? "Unselect Shown" : "Select Shown"}</span>
        </button>
      </div>

      <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
        {isLoading ? (
          <p className="py-6 text-center text-xs text-[var(--color-text-secondary)]">
            Loading cities...
          </p>
        ) : filteredOptions.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--color-text-secondary)]">
            No matching cities.
          </p>
        ) : (
          filteredOptions.map((opt) => {
            const checked = selectedSet.has(opt.value);
            return (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-sm hover:bg-[var(--color-surface)]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggleCity(opt.value)}
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                <span className="truncate">{opt.label}</span>
              </label>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2 text-xs text-[var(--color-text-secondary)]">
        <span>Selected: {selectedIds.length}</span>
        {selectedIds.length > 0 && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange([])}
            className="inline-flex items-center gap-1 text-[var(--color-error)] hover:underline disabled:opacity-50"
          >
            <X size={13} />
            <span>Clear</span>
          </button>
        )}
      </div>
    </div>
  );
}