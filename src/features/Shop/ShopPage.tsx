import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCart } from '@/features/cart/hooks/useCart';
import { useCategories } from '@/features/category/api/useCategories';
import { FeaturedSection } from '@/features/products/components/FeaturedSection';
import { ProductGrid } from '@/features/products/components/ProductGrid';
import { QuickViewModal } from '@/features/products/components/QuickViewModal';
import { useProducts } from '@/features/products/hooks/useProducts';

import { Breadcrumbs } from '@/shared/components/layout/Breadcrumbs';
import { Container } from '@/shared/components/layout/Container';
import { PageHeader } from '@/shared/components/layout/PageHeader';
import { useLang } from '@/shared/context/LanguageContext';
import { useUrlState } from '@/shared/hooks/useUrlState';

import type { Brand } from '@/features/brand/types/brand.types';
import type {
  Product,
  ProductFilters as IProductFilters,
} from '@/features/product/model/types/product.types';
import type { ProductVariant } from '@/features/product-variants/model/types/productVariant.types';

import { ShopPagination } from './components/ShopPagination';
import { ShopSearchInput } from './components/ShopSearchInput';
import { ShopToolbar } from './components/ShopToolbar';

const DEFAULT_FILTERS: IProductFilters = {
  category_id: undefined,
  brand: undefined,
  brand_id: undefined,
  min_price: undefined,
  max_price: undefined,
  sort: 'created_at',
  search: '',
  order: 'desc',
  page: 1,
  limit: 12,
};

const SORT_COLUMNS = ['created_at', 'id', 'min_price'] as const;
const EMPTY_FEATURED: Product<string>[] = [];
const EMPTY_BRANDS: Brand<string>[] = [];

function isValidCartPayload(
  variant: ProductVariant<string> | undefined,
  quantity: number,
): variant is ProductVariant<string> {
  if (!variant) return false;

  const variantId = Number(variant.id);
  const price = Number(variant.price);

  return (
    Number.isSafeInteger(variantId) &&
    variantId > 0 &&
    Number.isFinite(price) &&
    price >= 0 &&
    Number.isSafeInteger(quantity) &&
    quantity > 0
  );
}

export const ShopPage: React.FC = () => {
  const { t } = useTranslation('shop');
  const { isRTL } = useLang();
  const { addToCart } = useCart();

  const [quickViewProduct, setQuickViewProduct] =
    useState<Product<string> | null>(null);
  const [pendingSearch, setPendingSearch] = useState<string | null>(null);

  const [filters, setFilters] =
    useUrlState<IProductFilters>(DEFAULT_FILTERS);

  const normalizedFilters = useMemo<IProductFilters>(() => {
    const sort = SORT_COLUMNS.includes(
      filters.sort as (typeof SORT_COLUMNS)[number],
    )
      ? filters.sort
      : 'created_at';
    const order = filters.order === 'asc' ? 'asc' : 'desc';

    return {
      ...DEFAULT_FILTERS,
      ...filters,
      sort,
      order,
      page: Math.max(1, Number(filters.page) || 1),
      limit: Math.max(1, Number(filters.limit) || 12),
    };
  }, [filters]);

  const { data, isLoading, isFetching } = useProducts(normalizedFilters);
  const { data: categories = [] } = useCategories();

  const activeSearch = (normalizedFilters.search ?? '').trim();
  const isSearching =
    isFetching || (pendingSearch !== null && pendingSearch !== activeSearch);

  const products = data?.items ?? [];
  const totalPages = data?.pagination?.last_page ?? 1;
  const totalProducts = data?.pagination?.total ?? 0;
  const currentPage = normalizedFilters.page ?? 1;

  const handleSearchChange = useCallback(
    (searchValue: string) => {
      const nextTrimmed = searchValue.trim();

      setPendingSearch(nextTrimmed || null);
      setFilters({
        search: searchValue,
        page: 1,
      });
    },
    [setFilters],
  );

  const handleFiltersChange = useCallback(
    (newFilters: IProductFilters) => {
      setFilters(newFilters);
    },
    [setFilters],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      setFilters({ page }, { resetPage: false });
    },
    [setFilters],
  );

  const handleResetFilters = useCallback(() => {
    setPendingSearch(null);
    setFilters({ ...DEFAULT_FILTERS });
  }, [setFilters]);

  const handleAddToCart = useCallback(
    async (
      product: Product<string>,
      variant?: ProductVariant<string>,
      quantity = 1,
    ) => {
      if (!isValidCartPayload(variant, quantity)) {
        return;
      }

      try {
        await addToCart({
          product_variant_id: Number(variant.id),
          quantity,
          product: {
            name: product.name,
            thumbnail: product.thumbnail ?? null,
          },
          variant: {
            price: Number(variant.price),
            sku: variant.sku,
            color: variant.attributes?.color ?? null,
            size: variant.attributes?.size ?? null,
          },
        });
      } catch (error) {
        console.error(
          t('errors.addToCart', 'حدث خطأ أثناء إضافة المنتج للسلة'),
          error,
        );
      }
    },
    [addToCart, t],
  );

  return (
    <main className="min-h-screen bg-surface pb-12">
      {EMPTY_FEATURED.length > 0 && (
        <FeaturedSection
          products={EMPTY_FEATURED}
          onAddToCart={handleAddToCart}
          onQuickView={setQuickViewProduct}
          onToggleWishlist={() => {}}
        />
      )}

      <Container className="pt-6">
        <Breadcrumbs
          items={[{ label: t('title', 'متجر المنتجات') }]}
          className="mb-4"
        />

        <PageHeader
          title={t('title')}
          description={t('subtitle')}
          actions={
            <ShopSearchInput
              value={normalizedFilters.search ?? ''}
              isLoading={isSearching}
              onChange={handleSearchChange}
            />
          }
        />

        <ShopToolbar
          filters={normalizedFilters}
          categories={categories}
          brands={EMPTY_BRANDS}
          productsCount={products.length}
          totalProducts={totalProducts}
          isSearching={isSearching}
          onChange={handleFiltersChange}
          onReset={handleResetFilters}
        />

        <section
          aria-label={t('productsSection', 'المنتجات')}
          className="relative min-w-0 flex-1"
        >
          <div
            className={
              isFetching && !isLoading
                ? 'opacity-60 transition-opacity duration-150'
                : 'transition-opacity duration-150'
            }
          >
            <ProductGrid
              products={products}
              isLoading={isLoading}
              onAddToCart={handleAddToCart}
              onQuickView={setQuickViewProduct}
              onToggleWishlist={() => {}}
            />
          </div>

          {!isLoading && (
            <ShopPagination
              currentPage={currentPage}
              totalPages={totalPages}
              isRTL={isRTL}
              onPageChange={handlePageChange}
            />
          )}
        </section>
      </Container>

      <QuickViewModal
        product={quickViewProduct}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={() => {}}
      />
    </main>
  );
};

export default ShopPage;