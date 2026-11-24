import { Navigate, useParams } from "react-router-dom";
import { useCategories } from "@/features/category/api/useCategories";
import NotFoundPage from "@/pages/Errors/NotFoundPage";
import PageError from "@/pages/Home/components/ui/PageError";
import { PageLoader } from "@/shared/components/LazyRoute";

export default function CategoryRoute() {
  const { slug } = useParams<{ slug: string }>();
  const { data: categories = [], isLoading, isError, refetch } = useCategories();

  if (isLoading) {
    return <PageLoader />;
  }

  if (isError) {
    return <PageError onRetry={() => void refetch()} />;
  }

  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    return <NotFoundPage />;
  }

  return (
    <Navigate
      to={`/shop?category_id=${encodeURIComponent(String(category.id))}`}
      replace
    />
  );
}
