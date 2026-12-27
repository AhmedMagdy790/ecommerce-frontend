import type { MenuApiResponse } from "../../model/types/menuItem.api";
import type { MenuItemDTO, NavMenuDTO } from "../../model/types/navigation.dto";
import type { MappedNavMenu, NavLinkItem } from "../../model/types/navigation.types";

function normalizeHref(item: MenuItemDTO): { href: string; isExternal: boolean } {
  const rawUrl = item.url?.trim() || "";
  const rawSlug = (item.slug ?? item.page?.slug)?.trim() || "";

  if (/^https?:\/\//i.test(rawUrl)) {
    return { href: rawUrl, isExternal: true };
  }

  if (rawUrl.startsWith("/")) {
    return { href: rawUrl, isExternal: false };
  }

  if (rawSlug) {
    return { href: `/${rawSlug.replace(/^\/+/, "")}`, isExternal: false };
  }

  if (rawUrl && rawUrl !== "#") {
    return { href: `/${rawUrl.replace(/^\/+/, "")}`, isExternal: false };
  }

  return { href: "#", isExternal: false };
}

export function mapMenuItemDTO(item: MenuItemDTO): NavLinkItem {
  const { href, isExternal } = normalizeHref(item);

  const children = (item.children ?? [])
    .map(mapMenuItemDTO)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    id: item.id,
    title: item.title,
    href,
    isExternal,
    isActive: item.is_active ?? true,
    sortOrder: item.sort_order ?? 0,
    children,
  };
}

export function mapNavMenuDTO(dto: NavMenuDTO): MappedNavMenu {
  const items = (dto.items ?? [])
    .map(mapMenuItemDTO)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    id: dto.id,
    name: dto.name,
    location: dto.location,
    isActive: dto.is_active,
    items,
  };
}

export function extractNavMenu(response?: MenuApiResponse | null): MappedNavMenu | null {
  const rawMenu = response?.data?.menu ?? response?.menu;
  if (!rawMenu) return null;
  return mapNavMenuDTO(rawMenu);
}