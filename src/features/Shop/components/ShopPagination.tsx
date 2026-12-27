import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ShopPaginationProps {
  currentPage: number;
  totalPages: number;
  isRTL: boolean;
  onPageChange: (page: number) => void;
}

export const ShopPagination: React.FC<ShopPaginationProps> = ({
  currentPage,
  totalPages,
  isRTL,
  onPageChange,
}) => {
  const { t } = useTranslation('shop');
  const PrevIcon = isRTL ? ChevronRight : ChevronLeft;
  const NextIcon = isRTL ? ChevronLeft : ChevronRight;

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label={t('pagination.label', 'التنقل بين صفحات المنتجات')}
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label={t('pagination.previous', 'الصفحة السابقة')}
        className="flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-text-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <PrevIcon aria-hidden="true" className="h-4 w-4" />
      </button>

      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
        const isCurrentPage = currentPage === page;

        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={t('pagination.goToPage', {
              page,
              defaultValue: `الانتقال إلى الصفحة ${page}`,
            })}
            aria-current={isCurrentPage ? 'page' : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-control text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isCurrentPage
                ? 'bg-primary text-text-inverse'
                : 'border border-border bg-surface text-text-primary hover:bg-surface-hover'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label={t('pagination.next', 'الصفحة التالية')}
        className="flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-text-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
      >
        <NextIcon aria-hidden="true" className="h-4 w-4" />
      </button>
    </nav>
  );
};