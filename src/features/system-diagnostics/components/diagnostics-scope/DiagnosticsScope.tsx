import {
  CheckCircle2,
  Info,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { useLang } from "@/shared/context/LanguageContext";

const scopeItems = {
  included: {
    en: [
      "Application availability",
      "Database connectivity",
      "Cache read and write operations",
      "Queue worker execution",
      "Reverb event broadcasting",
      "Browser event acknowledgment",
    ],
    ar: [
      "توفر التطبيق",
      "الاتصال بقاعدة البيانات",
      "عمليات القراءة والكتابة في Cache",
      "تنفيذ المهام بواسطة Queue Worker",
      "إرسال أحداث Reverb",
      "تأكيد استقبال المتصفح للأحداث",
    ],
  },

  excluded: {
    en: [
      "Creating or modifying real orders",
      "Customer notifications",
      "Payment processing",
      "External shipping provider operations",
    ],
    ar: [
      "إنشاء أو تعديل طلبات حقيقية",
      "إرسال إشعارات للعملاء",
      "تنفيذ عمليات الدفع",
      "تنفيذ عمليات مع شركات الشحن الخارجية",
    ],
  },
};

export default function DiagnosticsScope() {
  const { lang } = useLang();

  const isArabic = lang === "ar";

  const includedItems = isArabic
    ? scopeItems.included.ar
    : scopeItems.included.en;

  const excludedItems = isArabic
    ? scopeItems.excluded.ar
    : scopeItems.excluded.en;

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-5 flex items-center gap-2">
        <Info size={19} className="text-primary" />

        <h2 className="font-semibold text-gray-900 dark:text-white">
          {isArabic ? "نطاق الفحص" : "Diagnostic Scope"}
        </h2>
      </div>

      <div className="space-y-5">
        {/* Included */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={17} className="text-green-600" />

            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {isArabic ? "يشمل الفحص" : "Included in checks"}
            </h3>
          </div>

          <ul className="space-y-2">
            {includedItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
              >
                <CheckCircle2
                  size={16}
                  className="mt-0.5 shrink-0 text-green-600"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800" />

        {/* Excluded */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Info size={17} className="text-gray-500" />

            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {isArabic ? "خارج نطاق الفحص" : "Outside diagnostic scope"}
            </h3>
          </div>

          <ul className="space-y-2">
            {excludedItems.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
              >
                <XCircle
                  size={16}
                  className="mt-0.5 shrink-0 text-gray-400"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-5 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
        {isArabic
          ? "الفحوصات التشخيصية لا تنشئ طلبات حقيقية ولا تغير بيانات المتجر."
          : "Diagnostic checks do not create real orders or modify store data."}
      </p>
    </section>
  );
}