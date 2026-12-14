interface ModalLoadingProps {
  message?: string;
}

export function ModalLoading({
  message = "جاري تحميل البيانات...",
}: ModalLoadingProps) {
  return (
    <div
      className="flex min-h-[250px] flex-col items-center justify-center gap-3"
      role="status"
      aria-live="polite"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)]" />

      <p className="text-sm font-medium text-[var(--color-text-secondary)]">
        {message}
      </p>
    </div>
  );
}