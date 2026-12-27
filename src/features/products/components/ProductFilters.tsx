import React, { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Filter, RotateCcw, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { Brand } from '@/features/brand/types/brand.types';
import type { Category } from '@/features/category/model/types/category.types';
import type { ProductFilters as IProductFilters } from '@/features/product/model/types/product.types';
import { Drawer } from '@/shared/components/Drawer';
import { useLang } from '@/shared/context/LanguageContext';
import { PriceRangeFilter } from '@/shared/components/Filtter/PriceRangeFilter';

interface ProductFiltersProps {
  filters: IProductFilters;
  onChange: (filters: IProductFilters) => void;
  onReset: () => void;
  categories?: Category<string>[];
  brands?: Brand<string>[];
  disabledSearch?: boolean;
}

type FilterSection = 'search' | 'category' | 'price' | 'brand';

const INPUT_CLASS =
  'w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20';

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onChange,
  onReset,
  categories = [],
  brands = [],
  disabledSearch = false,
}) => {
  const { t } = useTranslation('productFilters');
  const { isRTL } = useLang();

  const [isOpen, setIsOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<FilterSection, boolean>>({
    search: true,
    category: true,
    price: true,
    brand: true,
  });

  const searchValue = searchDraft ?? filters.search ?? '';

  useEffect(() => {
    if (disabledSearch || searchDraft === null) return;

    const trimmed = searchDraft.trim();
    const current = (filters.search ?? '').trim();
    if (trimmed === current) return;

    const timer = window.setTimeout(() => {
      onChange({
        ...filters,
        search: trimmed || undefined,
        page: 1,
      });
    }, 500);

    return () => window.clearTimeout(timer);
  }, [disabledSearch, filters, onChange, searchDraft]);

  const toggleSection = useCallback((section: FilterSection) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const handlePriceApply = useCallback(
    ({ min, max }: { min?: number; max?: number }) => {
      onChange({
        ...filters,
        min_price: min,
        max_price: max,
        page: 1,
      });
      setIsOpen(false);
    },
    [filters, onChange],
  );

  const handleCategorySelect = useCallback(
    (categoryId: number | string) => {
      const isSelected = String(filters.category_id ?? '') === String(categoryId);
      onChange({
        ...filters,
        category_id: isSelected ? undefined : categoryId,
        page: 1,
      });
    },
    [filters, onChange],
  );

  const handleBrandSelect = useCallback(
    (brandId: number | string) => {
      const currentBrand = filters.brand_id ?? filters.brand;
      const isSelected = String(currentBrand ?? '') === String(brandId);
      onChange({
        ...filters,
        brand_id: isSelected ? undefined : brandId,
        brand: undefined,
        page: 1,
      });
    },
    [filters, onChange],
  );

  const handleResetAll = useCallback(() => {
    setSearchDraft(null);
    onReset();
    setIsOpen(false);
  }, [onReset]);

  const activeFiltersCount = [
    filters.category_id ? 1 : 0,
    filters.brand_id ?? filters.brand ? 1 : 0,
    filters.min_price !== undefined || filters.max_price !== undefined ? 1 : 0,
    !disabledSearch && filters.search?.trim() ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const selectedBrandId = filters.brand_id ?? filters.brand;
  const priceKey = `${filters.min_price ?? ''}-${filters.max_price ?? ''}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-expanded={isOpen}
        aria-controls="product-filters-sidebar"
        className="inline-flex items-center gap-2 rounded-control bg-surface-secondary px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Filter aria-hidden="true" className="h-4 w-4 text-primary" />
        <span>{t('filtersButton', 'الفلاتر')}</span>
        {activeFiltersCount > 0 && (
          <span className="rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-text-inverse">
            {activeFiltersCount}
          </span>
        )}
      </button>

      <Drawer
        id="product-filters-sidebar"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={t('title')}
        closeLabel={t('close')}
        isRTL={isRTL}
      >
        <div className="flex flex-col gap-5 p-4">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2 text-base font-bold text-text-primary">
              <Filter aria-hidden="true" className="h-5 w-5 text-primary" />
              <h2>{t('title')}</h2>
            </div>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 rounded-control text-xs font-medium text-text-muted transition-colors hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{t('reset')}</span>
            </button>
          </div>

          {!disabledSearch && (
            <section className="border-b border-border pb-4">
              <button
                type="button"
                onClick={() => toggleSection('search')}
                aria-expanded={openSections.search}
                className="flex w-full items-center justify-between gap-3 rounded-control py-2 text-sm font-semibold text-text-primary"
              >
                <span>{t('search.title')}</span>
                {openSections.search ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {openSections.search && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = searchValue.trim();
                    onChange({ ...filters, search: trimmed || undefined, page: 1 });
                    setSearchDraft(null);
                  }}
                  className="relative mt-3"
                >
                  <input
                    type="search"
                    value={searchValue}
                    onChange={(e) => setSearchDraft(e.target.value)}
                    onBlur={() => setSearchDraft(null)}
                    placeholder={t('search.placeholder')}
                    className={`${INPUT_CLASS} ${isRTL ? 'pl-10 text-right' : 'pr-10 text-left'}`}
                  />
                  <button
                    type="submit"
                    aria-label={t('search.submit')}
                    className={`absolute top-1/2 -translate-y-1/2 rounded-control p-1 text-text-muted hover:text-primary ${
                      isRTL ? 'left-2' : 'right-2'
                    }`}
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>
              )}
            </section>
          )}

          {categories.length > 0 && (
            <section className="border-b border-border pb-4">
              <button
                type="button"
                onClick={() => toggleSection('category')}
                aria-expanded={openSections.category}
                className="flex w-full items-center justify-between gap-3 rounded-control py-2 text-sm font-semibold text-text-primary"
              >
                <span>{t('categories.title')}</span>
                {openSections.category ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {openSections.category && (
                <div className="mt-3 flex max-h-48 flex-col gap-1.5 overflow-y-auto">
                  {categories.map((category) => {
                    const isSelected = String(filters.category_id ?? '') === String(category.id);
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handleCategorySelect(category.id)}
                        aria-pressed={isSelected}
                        className={`flex w-full items-center justify-between rounded-control px-3 py-2 text-sm ${
                          isSelected
                            ? 'bg-primary/10 font-semibold text-primary'
                            : 'text-text-secondary hover:bg-surface-hover'
                        }`}
                      >
                        <span>{category.name}</span>
                        {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          <section className="border-b border-border pb-4">
            <button
              type="button"
              onClick={() => toggleSection('price')}
              aria-expanded={openSections.price}
              className="flex w-full items-center justify-between gap-3 rounded-control py-2 text-sm font-semibold text-text-primary"
            >
              <span>{t('price.title')}</span>
              {openSections.price ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {openSections.price && (
              <PriceRangeFilter
                key={priceKey}
                minValue={filters.min_price}
                maxValue={filters.max_price}
                onApply={handlePriceApply}
                inputClassName={INPUT_CLASS}
                buttonClassName="w-full rounded-control bg-surface-secondary px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-primary hover:text-text-inverse disabled:cursor-not-allowed disabled:opacity-50"
                labels={{
                  min: t('price.min'),
                  max: t('price.max'),
                  minPlaceholder: t('price.minPlaceholder'),
                  maxPlaceholder: t('price.maxPlaceholder'),
                  apply: t('price.apply'),
                  invalidRange: t('price.invalidRange'),
                }}
              />
            )}
          </section>

          {brands.length > 0 && (
            <section className="pb-4">
              <button
                type="button"
                onClick={() => toggleSection('brand')}
                aria-expanded={openSections.brand}
                className="flex w-full items-center justify-between gap-3 rounded-control py-2 text-sm font-semibold text-text-primary"
              >
                <span>{t('brands.title')}</span>
                {openSections.brand ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {openSections.brand && (
                <div className="mt-3 flex max-h-48 flex-col gap-1 overflow-y-auto">
                  {brands.map((brand) => {
                    const isSelected = String(selectedBrandId ?? '') === String(brand.id);
                    return (
                      <label
                        key={brand.id}
                        className="flex cursor-pointer items-center gap-2.5 rounded-control px-2 py-2 text-sm text-text-secondary hover:bg-surface-hover"
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleBrandSelect(brand.id)}
                          className="h-4 w-4 rounded border-border accent-primary"
                        />
                        <span>{brand.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </Drawer>
    </>
  );
};