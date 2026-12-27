import type { Page } from "@/features/cms/page/model/types/page.types";
import type { PaginationFilters } from "@/shared/types/pagination";
import type {
  PublishSnapshotPayload,
  SnapshotReport,
} from "@/shared/types/snapshot.types";
import type { TranslatedText } from "@/shared/types/types";

export interface NavMenuItem<TText = TranslatedText | string> {
  id: number;
  nav_menu_id: number;
  page_id?: number | null;
  title: TText;
  url?: string | null;
  parent_id?: number | null;
  sort_order: number;
  is_active: boolean;

  // العلاقات المحملة
  page?: Page | null;
  children?: NavMenuItem<TText>[];

  created_at?: string;
  updated_at?: string;
}

export interface NavigationLocation {
  value: string;
  label: TranslatedText;
}

export interface NavMenu<TText = TranslatedText> {
  id: number;
  name: TText; // يطابق casts['name' => 'json'] في NavMenu model
  location: string; // header, footer, mobile
  is_active: boolean;

  // العناصر الرئيسية (الشجرة)
  items?: NavMenuItem<TText>[];

  created_at?: string;
  updated_at?: string;
}

export interface MappedNavMenu<TText = TranslatedText | string> {
  id: number;
  name: TText;
  location: string;
  isActive: boolean;
  items: NavLinkItem[];
  created_at?: string;
  updated_at?: string;
}

export interface NavMenuFilters extends PaginationFilters {
  search?: string;
  location?: string;
  is_active?: boolean | string;
}

// ==========================================
// Snapshot & Public DTOs (للـ Mapper و API)
// ==========================================
export interface NavigationSnapshotExtra {
  location?: string;
}

export type PublishNavigationSnapshotPayload =
  PublishSnapshotPayload<NavigationSnapshotExtra> & {
    location?: string;
  };

export type NavigationSnapshotReport = SnapshotReport;

export interface MenuItemDTO {
  id: number;
  title: TranslatedText | string;
  url?: string | null;
  slug?: string | null;
  page?: { slug?: string | null } | null;
  is_active?: boolean;
  sort_order?: number;
  children?: MenuItemDTO[];
}

export interface NavMenuDTO {
  id: number;
  name: TranslatedText | string;
  location: string;
  is_active: boolean;
  items?: MenuItemDTO[];
}

export interface MenuApiResponse {
  menu?: NavMenuDTO;
  data?: {
    menu?: NavMenuDTO;
  };
}

export interface NavLinkItem {
  id: number;
  title: TranslatedText | string;
  href: string;
  isExternal: boolean;
  isActive: boolean;
  sortOrder: number;
  children: NavLinkItem[];
}

// ==========================================
// Initial Data Types (للنماذج Forms والتحرير)
// ==========================================
export type InitialNavMenuData = {
  id?: number;
  name: TranslatedText;
  location: string;
  is_active: boolean;
};

export type InitialNavMenuItemData = {
  id?: number;
  nav_menu_id: number;
  page?: Page | null;
  title: TranslatedText;
  url?: string | null;
  parent_id?: number | null;
  sort_order: number;
  is_active: boolean;
};