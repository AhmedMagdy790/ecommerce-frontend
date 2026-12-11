import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Send,
} from "lucide-react";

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
  const [queueReverbTestPending, setQueueReverbTestPending] = useState(false);
  const [orderChannelReadyState, setOrderChannelReadyState] = useState<{
    diagnosticId?: string;
    ready: boolean;
  }>({ diagnosticId: undefined, ready: false });
  const [orderEventTestPending, setOrderEventTestPending] = useState(false);
  const [orderEventTestFailed, setOrderEventTestFailed] = useState(false);

  const runDiagnostics = useRunDiagnostics();
  const diagnosticQuery = useDiagnosticRun(diagnosticId);

  const diagnosticRun = diagnosticQuery.data?.data;
  const orderChannelReady =
    Boolean(diagnosticId) &&
    orderChannelReadyState.diagnosticId === diagnosticId &&
    orderChannelReadyState.ready;

  const refetchRef = useRef(diagnosticQuery.refetch);
  const reverbStatusRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    refetchRef.current = diagnosticQuery.refetch;
  }, [diagnosticQuery.refetch]);

  useEffect(() => {
    reverbStatusRef.current = diagnosticRun?.checks?.reverb?.status;
  }, [diagnosticRun?.checks?.reverb?.status]);

  useEffect(() => {
    if (!diagnosticId) {
      return;
    }

    

    const activeDiagnosticId = diagnosticId;
    const channelName = `diagnostics.${activeDiagnosticId}`;
    const channel = echo.private(channelName);

    const ordersChannel = echo.private("admin.orders");
    let isOrderSubscribed = false;

    let isActive = true;

    const canUpdate = () => isActive;

    const handleOrderSubscribed = () => {
      if (!canUpdate() || isOrderSubscribed) {
        return;
      }

      isOrderSubscribed = true;
      setOrderChannelReadyState({
        diagnosticId: activeDiagnosticId,
        ready: true,
      });
    };

    ordersChannel.subscribed(handleOrderSubscribed);

    const handleOrderCreatedTest = (event: {
      is_test?: boolean;
      diagnostic_id?: string;
    }) => {
      if (
        !canUpdate() ||
        !event.is_test ||
        event.diagnostic_id !== activeDiagnosticId
      ) {
        return;
      }

      diagnosticsServices
        .acknowledgeOrderCreatedEvent(activeDiagnosticId)
        .then(() => {
          if (!canUpdate()) return;
          setOrderEventTestFailed(false);
          return refetchRef.current();
        })
        .catch((error) => {
          if (!canUpdate()) return;
          setOrderEventTestFailed(true);
          console.error("[DIAGNOSTICS][ORDER EVENT] Acknowledge failed", {
            diagnosticId: activeDiagnosticId,
            error,
          });
        });
    };

    const handleDiagnosticEvent = (event: { diagnostic_id: string }) => {
      if (!canUpdate() || event.diagnostic_id !== activeDiagnosticId) {
        return;
      }

      diagnosticsServices
        .acknowledgeReverb(activeDiagnosticId)
        .then(() => {
          if (!canUpdate()) return;
          setReverbTestFailed(false);
          return refetchRef.current();
        })
        .catch((error) => {
          if (!canUpdate()) return;
          setReverbTestFailed(true);
          console.error("[DIAGNOSTICS][REVERB] Acknowledge failed", {
            diagnosticId: activeDiagnosticId,
            error,
          });
        });
    };

    const handleReverbSubscribed = () => {
      if (!canUpdate()) return;

      const currentReverbStatus = reverbStatusRef.current;
      if (
        currentReverbStatus === "acknowledged" ||
        currentReverbStatus === "sent"
      ) {
        return;
      }

      diagnosticsServices
        .testReverb(activeDiagnosticId)
        .then((response) => {
          if (!canUpdate()) return;

          if (response.data.checks.reverb?.status === "failed") {
            setReverbTestFailed(true);
            console.error("[DIAGNOSTICS][REVERB] Initial test failed", {
              diagnosticId: activeDiagnosticId,
              reverb: response.data.checks.reverb,
            });
          }

          return refetchRef.current();
        })
        .catch((error) => {
          if (!canUpdate()) return;
          setReverbTestFailed(true);
          console.error("[DIAGNOSTICS][REVERB] Initial test error", {
            diagnosticId: activeDiagnosticId,
            error,
          });
        });
    };

    ordersChannel.listen(".order.created", handleOrderCreatedTest);
    channel.listen(".diagnostics.event", handleDiagnosticEvent);
    channel.subscribed(handleReverbSubscribed);

    return () => {
      isActive = false;
      ordersChannel.stopListening(".order.created", handleOrderCreatedTest);
      channel.stopListening(".diagnostics.event", handleDiagnosticEvent);
      echo.leave(channelName);
    };
  }, [diagnosticId]);

  const handleRunDiagnostics = () => {
    setReverbTestFailed(false);
    setQueueReverbTestPending(false);
    setOrderEventTestFailed(false);
    setOrderChannelReadyState({ diagnosticId: undefined, ready: false });

    runDiagnostics.mutate(undefined, {
      onSuccess: (response) => {
        setDiagnosticId(response.data.id);
      },
    });
  };

  const handleTestQueueAndReverb = async () => {
    if (!diagnosticId) {
      return;
    }

    setQueueReverbTestPending(true);
    setReverbTestFailed(false);

    try {
      const reverbResponse = await diagnosticsServices.testReverb(diagnosticId);

      if (reverbResponse.data.checks.reverb?.status === "failed") {
        setReverbTestFailed(true);
        console.error("[DIAGNOSTICS][REVERB] Manual test failed", {
          diagnosticId,
          reverb: reverbResponse.data.checks.reverb,
        });
      }

      const latestRun = await refetchRef.current();
      const updatedRun = latestRun.data?.data;

      if (updatedRun?.checks.queue?.status === "failed") {
        console.error("[DIAGNOSTICS][QUEUE] Check failed", {
          diagnosticId,
          queue: updatedRun.checks.queue,
        });
      }
    } catch (error) {
      setReverbTestFailed(true);
      console.error("[DIAGNOSTICS] Queue & Reverb test failed", {
        diagnosticId,
        error,
      });
    } finally {
      setQueueReverbTestPending(false);
    }
  };

  const handleTestOrderCreatedEvent = () => {
    if (!diagnosticId) {
      return;
    }

    setOrderEventTestPending(true);
    setOrderEventTestFailed(false);

    diagnosticsServices
      .testOrderCreatedEvent(diagnosticId)
      .then((response) => {
        if (response.data.checks.order_created_event?.status === "failed") {
          setOrderEventTestFailed(true);
          console.error("[DIAGNOSTICS][ORDER EVENT] Test failed", {
            diagnosticId,
            orderEvent: response.data.checks.order_created_event,
          });
        }

        return refetchRef.current();
      })
      .catch((error) => {
        setOrderEventTestFailed(true);
        console.error("[DIAGNOSTICS][ORDER EVENT] Test error", {
          diagnosticId,
          error,
        });
      })
      .finally(() => {
        setOrderEventTestPending(false);
      });
  };

  const queueStatus = diagnosticRun?.checks.queue?.status;
  const reverbStatus = diagnosticRun?.checks.reverb?.status;
  const orderEventStatus = diagnosticRun?.checks.order_created_event?.status;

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

      {/* Order event error */}
      {orderEventTestFailed && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          <AlertCircle size={18} className="shrink-0" />
          <p>
            {isArabic
              ? "فشل إرسال أو استلام حدث إنشاء الطلب التجريبي."
              : "The test order-created event failed to send or receive."}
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
          {/* Queue & Reverb test card */}
          <section className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {isArabic
                  ? "اختبار Queue و Reverb"
                  : "Test Queue & Reverb"}
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {isArabic
                  ? "يتحقق من حالة الطابور ويبث حدث اختبار عبر Reverb ويسجل أي خطأ في اللوج."
                  : "Checks queue status, dispatches a Reverb test event, and logs errors."}
              </p>
              {(queueStatus || reverbStatus) && (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {isArabic
                    ? `Queue: ${queueStatus ?? "-"} | Reverb: ${reverbStatus ?? "-"}`
                    : `Queue: ${queueStatus ?? "-"} | Reverb: ${reverbStatus ?? "-"}`}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleTestQueueAndReverb}
              disabled={!diagnosticId || queueReverbTestPending}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {queueReverbTestPending ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : reverbStatus === "acknowledged" &&
                queueStatus === "passed" ? (
                <CheckCircle2 size={17} />
              ) : (
                <Send size={17} />
              )}
              {queueReverbTestPending
                ? isArabic
                  ? "جاري الاختبار..."
                  : "Testing..."
                : !diagnosticId
                  ? isArabic
                    ? "ابدأ الفحص أولًا"
                    : "Run diagnostics first"
                  : isArabic
                    ? "اختبار Queue و Reverb"
                    : "Test Queue & Reverb"}
            </button>
          </section>

          {/* Order-created test event card */}
          <section className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {isArabic
                  ? "اختبار حدث إنشاء الطلب"
                  : "Test Order-Created Event"}
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {isArabic
                  ? "يرسل حدثًا تجريبيًا للمشرفين فقط، ولا ينشئ طلبًا حقيقيًا."
                  : "Broadcasts a test event to admins only; no real order is created."}
              </p>
              {orderEventStatus && (
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                  {isArabic ? "الحالة: " : "Status: "}
                  {orderEventStatus === "acknowledged"
                    ? isArabic
                      ? "تم الاستلام"
                      : "Received"
                    : orderEventStatus === "sent"
                      ? isArabic
                        ? "تم الإرسال، في انتظار الاستلام"
                        : "Sent, waiting for receipt"
                      : orderEventStatus === "failed"
                        ? isArabic
                          ? "فشل"
                          : "Failed"
                        : orderEventStatus}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleTestOrderCreatedEvent}
              disabled={
                !diagnosticId ||
                !orderChannelReady ||
                orderEventTestPending
              }
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {orderEventTestPending ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : orderEventStatus === "acknowledged" ? (
                <CheckCircle2 size={17} />
              ) : (
                <Send size={17} />
              )}
              {orderEventTestPending
                ? isArabic
                  ? "جاري الاختبار..."
                  : "Testing..."
                : !diagnosticId
                  ? isArabic
                    ? "ابدأ الفحص أولًا"
                    : "Run diagnostics first"
                  : !orderChannelReady
                    ? isArabic
                      ? "جاري الاتصال..."
                      : "Connecting..."
                    : orderEventStatus === "sent"
                      ? isArabic
                        ? "إعادة إرسال الاختبار"
                        : "Retry Test"
                      : orderEventStatus === "acknowledged"
                        ? isArabic
                          ? "اختبار مرة أخرى"
                          : "Test Again"
                        : isArabic
                          ? "اختبار الحدث"
                          : "Test Event"}
            </button>
          </section>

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