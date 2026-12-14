import { useRouteError, isRouteErrorResponse, useNavigate } from "react-router-dom";
import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";

export default function DashboardErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = "حدث خطأ غير متوقع";
  let message = "تعذر تحميل الصفحة. حاول مرة أخرى.";

  if (isRouteErrorResponse(error)) {
    title = `خطأ ${error.status}`;

    if (error.status === 404) {
      message = "الصفحة التي تبحث عنها غير موجودة.";
    } else if (error.status === 403) {
      message = "ليس لديك صلاحية للوصول إلى هذه الصفحة.";
    }
  } else if (error instanceof Error) {
    // التفاصيل التقنية للتطوير فقط
    console.error("Dashboard Route Error:", error);
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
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
            إعادة المحاولة
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--background)]"
          >
            <ArrowLeft size={16} />
            العودة للرئيسية
          </button>
        </div>
      </div>
    </div>
  );
}