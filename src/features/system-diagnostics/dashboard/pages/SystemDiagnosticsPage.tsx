import { useEffect, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";

import DiagnosticsHeader from "../../components/diagnostics-header/DiagnosticsHeader";
import DiagnosticsOverview from "../../components/diagnostics-overview/DiagnosticsOverview";
import EnvironmentDiagnostics from "../../components/environment-diagnostics/EnvironmentDiagnostics";
import DiagnosticsActivity from "../../components/diagnostics-activity/DiagnosticsActivity";
import DiagnosticsScope from "../../components/diagnostics-scope/DiagnosticsScope";

import { useRunDiagnostics } from "../../hooks/useRunDiagnostics";
import { useDiagnosticRun } from "../../hooks/useDiagnosticRun";

import { diagnosticsServices } from "../../api/diagnostics.service";

import { useLang } from "@/shared/context/LanguageContext";
import echo from "@/lib/echo";

export default function SystemDiagnosticsPage() {
  const { lang } = useLang();
  const isArabic = lang === "ar";

  const [diagnosticId, setDiagnosticId] = useState<string>();
  const [reverbTestFailed, setReverbTestFailed] = useState(false);

  const runDiagnostics = useRunDiagnostics();
  const diagnosticQuery = useDiagnosticRun(diagnosticId);

  const diagnosticRun = diagnosticQuery.data?.data;

  useEffect(() => {
    if (!diagnosticId) return;

    const channelName = `diagnostics.${diagnosticId}`;
    const channel = echo.private(channelName);

    let isActive = true;

    channel.listen(
      ".diagnostics.event",
      (event: { diagnostic_id: string }) => {
        if (!isActive || event.diagnostic_id !== diagnosticId) {
          return;
        }

        diagnosticsServices
          .acknowledgeReverb(diagnosticId)
          .then(() => {
            if (isActive) {
              return diagnosticQuery.refetch();
            }
          })
          .catch(() => {
            if (isActive) {
              setReverbTestFailed(true);
            }
          });
      }
    );

    channel.subscribed(() => {
      if (!isActive) return;

      diagnosticsServices
        .testReverb(diagnosticId)
        .then((response) => {
          if (!isActive) return;

          if (response.data.checks.reverb?.status === "failed") {
            setReverbTestFailed(true);
          }

          return diagnosticQuery.refetch();
        })
        .catch(() => {
          if (isActive) {
            setReverbTestFailed(true);
          }
        });
    });

    return () => {
      isActive = false;
      echo.leave(channelName);
    };
  }, [diagnosticId, diagnosticQuery.refetch]);

  const handleRunDiagnostics = () => {
    setReverbTestFailed(false);

    runDiagnostics.mutate(undefined, {
      onSuccess: (response) => {
        setDiagnosticId(response.data.id);
      },
    });
  };

  return (
    <div className="space-y-6">
      <DiagnosticsHeader
        onRun={handleRunDiagnostics}
        isRunning={runDiagnostics.isPending}
      />

      {/* Run error */}
      {runDiagnostics.isError && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          <AlertCircle size={18} className="shrink-0" />

          <p>
            {isArabic
              ? "حدث خطأ أثناء بدء الفحص. حاول مرة أخرى."
              : "Failed to start diagnostics. Please try again."}
          </p>
        </div>
      )}

      {/* Monitoring error */}
      {diagnosticQuery.isError && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          <AlertCircle size={18} className="shrink-0" />

          <p>
            {isArabic
              ? "تعذر تحميل نتائج الفحص."
              : "Unable to retrieve diagnostic results."}
          </p>
        </div>
      )}

      {/* Reverb error */}
      {reverbTestFailed && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          <AlertCircle size={18} className="shrink-0" />

          <p>
            {isArabic
              ? "فشل اختبار الاتصال الفوري أو تأكيد استلام الحدث."
              : "The real-time event test or its acknowledgement failed."}
          </p>
        </div>
      )}

      {/* Initial loading */}
      {diagnosticQuery.isLoading && diagnosticId && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <LoaderCircle size={16} className="animate-spin" />

          {isArabic
            ? "جاري تحميل نتائج الفحص..."
            : "Loading diagnostic results..."}
        </div>
      )}

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <DiagnosticsOverview
            checks={diagnosticRun?.checks}
            isLoading={diagnosticQuery.isLoading}
          />

          <EnvironmentDiagnostics
            checks={diagnosticRun?.checks?.environment}
            isLoading={diagnosticQuery.isLoading}
          />

          <DiagnosticsActivity
            runs={diagnosticRun ? [diagnosticRun] : []}
            isLoading={diagnosticQuery.isLoading}
          />
        </div>

        <aside className="min-w-0">
          <DiagnosticsScope />
        </aside>
      </div>
    </div>
  );
}