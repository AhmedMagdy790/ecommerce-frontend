import type { PaymentGateway } from "./types";

interface Props {
  gateway: PaymentGateway;
  selected: boolean;
  onSelect: (gatewayId: number) => void;
  disabled?: boolean;
}

export default function PaymentGatewayOption({
  gateway,
  selected,
  onSelect,
  disabled = false,
}: Props) {
  return (
    <label
      className={`
        flex items-center gap-3 p-3 rounded-xl border
        transition-colors
        ${
          disabled
            ? "opacity-60 cursor-not-allowed"
            : "cursor-pointer"
        }
        ${
          selected
            ? "border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]"
            : "border-[var(--border)] hover:bg-[var(--surface-secondary)]"
        }
      `}
    >
      <input
        type="radio"
        name="payment_gateway"
        value={gateway.id}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect(gateway.id)}
        className="accent-[var(--brand-primary)]"
      />

      {gateway.logo && (
        <img
          src={gateway.logo}
          alt={gateway.name}
          className="w-9 h-9 object-contain"
        />
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-[var(--text-primary)]">
          {gateway.name}
        </p>

        {gateway.description && (
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {gateway.description}
          </p>
        )}
      </div>

      {selected && (
        <span className="
          text-[10px] font-semibold
          text-[var(--brand-primary)]
        ">
          {/* The parent supplies the translated label if needed */}
        </span>
      )}
    </label>
  );
}