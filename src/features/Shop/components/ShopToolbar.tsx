import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ProductFilters } from '@/features/products/components/ProductFilters';
import type { ProductFilters as IProductFilters } from '@/features/product/model/types/product.types';
import type { Brand } from '@/features/brand/types/brand.types';
import type { Category } from '@/features/category/model/types/category.types';

interface ShopToolbarProps {
  filters: IProductFilters;
  categories: Category<string>[];
  brands: Brand<string>[];
  productsCount: number;
  totalProducts: number;
  isSearching: boolean;
  onChange: (newFilters: Partial<IProductFilters>) => void;
  onReset: () => void;
}

export const ShopToolbar: React.FC<ShopToolbarProps> = ({
  filters,
  categories,
  brands,
  productsCount,
  totalProducts,
  isSearching,
  onChange,
  onReset,
}) => {
  const { t } = useTranslation('shop');
  const { t: tc } = useTranslation('common');

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-border bg-surface p-3 shadow-sm">
      <ProductFilters
        filters={filters}
        onChange={onChange}
        disabledSearch={true}
        onReset={onReset}
        categories={categories}
        brands={brands}
      />

      <div className="flex items-center gap-2 text-xs text-text-muted">
        {isSearching && (
          <span className="inline-flex items-center gap-1 text-primary">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            {tc('search.searchingFor', 'جاري البحث...')}
          </span>
        )}
        <span>
          {t('showingProducts', 'المنتجات المعروضة:')}{' '}
          <span className="font-semibold text-text-primary">
            {t('productsCount', '{{count}} من أصل {{total}}', {
              count: productsCount,
              total: totalProducts,
            })}
          </span>
        </span>
      </div>
    </div>
  );
};