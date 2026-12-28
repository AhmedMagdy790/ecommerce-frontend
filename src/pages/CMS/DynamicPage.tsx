import { useParams } from "react-router-dom";
import { useLang } from "@/shared/context/LanguageContext";
import SectionRenderer from "@/pages/Home/components/SectionRenderer";
import PageLoading from "@/pages/Home/components/ui/PageLoading";
import PageError from "@/pages/Home/components/ui/PageError";
import SEO from "@/shared/components/seo/SEO";
import { useCmsPage } from "./hooks/useCmsPage";
import { useTranslation } from "react-i18next";

export default function DynamicCmsPage() {
  const { slug } = useParams();
  const { lang } = useLang();
  const { t } = useTranslation("common")

  const pageSlug = location.pathname === "/" ? "home" : slug;

  const { data, isLoading, error, refetch } = useCmsPage(pageSlug);

  if (!pageSlug) {
    return (
      <PageError
        message={t("invalidLink")}
        onRetry={refetch}
      />
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (error || !data) {
    return (
      <PageError
        message={
          error instanceof Error
            ? error.message
            : lang === "ar"
              ? "لم يتم العثور على هذه الصفحة"
              : "Page not found"
        }
        onRetry={refetch}
      />
    );
  }

  // استخراج بيانات الصفحة بأمان (سواء كانت داخل data مباشرة أو داخل data.page)
  const pageObject = data;
  const sectionsData = pageObject?.sections ?? [];

  const pageTitle = pageObject?.meta_title || pageObject?.title || pageSlug;
  const pageDescription = pageObject?.meta_description;
  const canonicalUrl = `${import.meta.env.VITE_APP_URL}/${pageSlug}`;

  return (
    <>
      <SEO
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalUrl}
      />

      {/* عرض الأقسام ديناميكياً عبر المنسق مع الالتزام بمسافات النظام */}
      <main className="flex flex-col gap-16 pb-20 bg-background">
        <SectionRenderer sections={sectionsData} />
      </main>
    </>
  );
}