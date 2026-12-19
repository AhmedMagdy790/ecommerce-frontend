export function OrdersSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-4 py-2">
      <span className="sr-only">{label}</span>

      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="animate-pulse space-y-4 rounded-panel border border-border bg-surface p-4 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <div className="size-11 shrink-0 rounded-xl bg-surface-secondary" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-4 w-32 max-w-full rounded bg-surface-secondary" />
              <div className="h-3 w-24 max-w-full rounded bg-surface-secondary" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="h-10 rounded bg-surface-secondary" />
            <div className="h-10 rounded bg-surface-secondary" />
          </div>

          <div className="h-12 rounded-lg bg-surface-secondary" />
        </div>
      ))}
    </div>
  );
}