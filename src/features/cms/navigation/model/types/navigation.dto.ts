import type { z } from "zod";
import type { navMenuSchema, updateNavMenuSchema } from "../schema/navMenuSchema";
import type { navMenuItemSchema } from "../schema/navMenuItemSchema";
import type { TranslatedText } from "@/shared/types/types";

// NavMenu DTOs
export type CreateNavMenuDto = z.infer<typeof navMenuSchema>;
export type UpdateNavMenuDto = z.infer<typeof updateNavMenuSchema>;

// NavMenuItem DTOs
export type CreateNavMenuItemDto = z.infer<typeof navMenuItemSchema>;
export type UpdateNavMenuItemDto = Partial<CreateNavMenuItemDto>;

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