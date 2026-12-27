import React from 'react';
import { Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { DebouncedSearchInput } from '@/shared/components/DebouncedSearchInput';

interface ShopSearchInputProps {
  value: string;
  isLoading: boolean;
  onChange: (value: string) => void;
  className?: string;
}

export const ShopSearchInput: React.FC<ShopSearchInputProps> = ({
  value,
  isLoading,
  onChange,
  className = 'w-full sm:w-72',
}) => {
  const { t } = useTranslation('shop');
  const { t: tc } = useTranslation('common');

  return (
    <div className={`relative ${className}`}>
      <DebouncedSearchInput
        value={value}
        onChange={onChange}
        placeholder={t('searchPlaceholder', 'ابحث عن منتج...')}
        className="w-full"
      />

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-y-0 end-3 flex items-center"
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="sr-only">
            {tc('search.searchingFor', 'جاري البحث...')}
          </span>
        </div>
      )}
    </div>
  );
};