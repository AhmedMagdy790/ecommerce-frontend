import { useLang } from "@/shared/context/LanguageContext";

export default function DashboardPage() {
  const { lang } = useLang();

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold text-[var(--color-text-primary)]">
        {lang === "ar" ? "لوحة التحكم" : "Dashboard"}
      </h1>
      <p className="text-sm text-[var(--color-text-secondary)]">
        {lang === "ar"
          ? "نظرة عامة على المتجر."
          : "Store overview."}
      </p>
    </section>
  );
}
