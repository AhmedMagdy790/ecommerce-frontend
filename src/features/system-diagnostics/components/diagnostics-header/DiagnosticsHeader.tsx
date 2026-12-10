import { Activity, LoaderCircle, Play } from "lucide-react";

interface DiagnosticsHeaderProps {
  onRun: () => void;
  isRunning?: boolean;
  disabled?: boolean;
}

export default function DiagnosticsHeader({
  onRun,
  isRunning = false,
  disabled = false,
}: DiagnosticsHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Activity size={20} />
          </div>

          <span className="text-sm font-medium text-primary">
            System Monitoring
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          System Diagnostics
        </h1>

        <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
          Monitor your application health and verify the availability
          of critical services.
        </p>
      </div>

      <button
        type="button"
        onClick={onRun}
        disabled={disabled || isRunning}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isRunning ? (
          <>
            <LoaderCircle size={17} className="animate-spin" />
            Running diagnostics...
          </>
        ) : (
          <>
            <Play size={17} />
            Run Diagnostics
          </>
        )}
      </button>
    </div>
  );
}