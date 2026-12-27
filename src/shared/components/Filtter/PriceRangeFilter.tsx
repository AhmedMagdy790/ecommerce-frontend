import React, { useState } from 'react';

interface PriceRangeFilterProps {
  minValue?: number;
  maxValue?: number;
  labels: {
    min: string;
    max: string;
    minPlaceholder: string;
    maxPlaceholder: string;
    apply: string;
    invalidRange: string;
  };
  inputClassName: string;
  buttonClassName: string;
  onApply: (range: { min?: number; max?: number }) => void;
}

function parsePrice(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) && num >= 0 ? num : Number.NaN;
}

export const PriceRangeFilter: React.FC<PriceRangeFilterProps> = ({
  minValue,
  maxValue,
  labels,
  inputClassName,
  buttonClassName,
  onApply,
}) => {
  const [minPrice, setMinPrice] = useState(minValue?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(maxValue?.toString() ?? '');

  const parsedMin = parsePrice(minPrice);
  const parsedMax = parsePrice(maxPrice);

  const isInvalid =
    Number.isNaN(parsedMin) ||
    Number.isNaN(parsedMax) ||
    (parsedMin !== undefined &&
      parsedMax !== undefined &&
      parsedMin > parsedMax);

  return (
    <div className="mt-3 space-y-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <label className="mb-1 block text-xs text-text-muted">
            {labels.min}
          </label>
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder={labels.minPlaceholder}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className={inputClassName}
          />
        </div>

        <span aria-hidden="true" className="mt-8 text-text-muted">
          –
        </span>

        <div className="min-w-0 flex-1">
          <label className="mb-1 block text-xs text-text-muted">
            {labels.max}
          </label>
          <input
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder={labels.maxPlaceholder}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className={inputClassName}
          />
        </div>
      </div>

      {isInvalid && (
        <p role="alert" className="text-xs text-error">
          {labels.invalidRange}
        </p>
      )}

      <button
        type="button"
        disabled={isInvalid}
        onClick={() => onApply({ min: parsedMin, max: parsedMax })}
        className={buttonClassName}
      >
        {labels.apply}
      </button>
    </div>
  );
};