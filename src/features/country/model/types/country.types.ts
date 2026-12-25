import type { City } from "@/features/city/model/types/city.types";
import type { TranslatedText } from "@/shared/types/types";

export interface Country<TText = TranslatedText | string> {
  id: number;
  name: TText;
  code: string;
  currency: string;
  phone_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;

  cities_count?: number;
  cities?: City<TText>[];
}

export interface CountryOption {
  id: number;
  name: string;
  code: string;
  currency: string;
}

export interface CountryFormData {
  name: TranslatedText;
  code: string;
  currency: string;
  phone_code: string;
  is_active?: boolean;
}

export interface CountryFilters {
  search?: string;
  name?: string;
  code?: string;
  phone_code?: string;
  is_active?: boolean | "";
  per_page?: number;
  all?: boolean;
  [key: string]: unknown;
}

export interface CountryStats {
  total: number;
  active: number;
  inactive: number;
  trashed: number;
}