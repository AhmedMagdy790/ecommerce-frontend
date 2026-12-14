import {
  useRouteError,
  isRouteErrorResponse,
  useNavigate,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";

export default function DashboardErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();
  const { t } = useTranslation("common");

  let title = t("errors.unexpected", "حدث خطأ غير متوقع");
  let message = t(
    "errors.pageLoadFailed",
    "تعذر تحميل الصفحة. حاول مرة أخرى."
  );

  if (isRouteErrorResponse(error)) {
    title = t("errors.status", `خطأ ${error.status}`, {
      status: error.status,
    });

    if (error.status === 404) {
      message = t("errors.notFound", "الصفحة التي تبحث عنها غير موجودة.");
    } else if (error.status === 403) {
      message = t("errors.forbidden", "ليس لديك صلاحية للوصول إلى هذه الصفحة.");
    }
  } else if (error instanceof Error && import.meta.env.DEV) {
    console.error("Dashboard Route Error:", error);
  }

  return (
    <div
      role="alert"
      className="flex min-h-[60vh] items-center justify-center p-6"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-500">
          <AlertTriangle size={28} />
        </div>

        <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
          {title}
        </h2>

        <p className="mb-6 text-sm text-[var(--text-secondary)]">
          {message}
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <RefreshCw size={16} />
            {t("actions.retry", "إعادة المحاولة")}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--background)]"
          >
            <ArrowLeft size={16} />
            {t("actions.backHome", "العودة للرئيسية")}
          </button>
        </div>
      </div>
    </div>
  );
}