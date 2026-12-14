import React from "react";
import { HorizontaLDots } from "@/assets/icons";
import type { NavItem } from "../../../constants/sidebarData";
import { SidebarItemRow } from "./SidebarItemRow";
import { useLang } from "@/shared/context/LanguageContext";

type OpenSubmenuState = {
  type: "main" | "others";
  index: number;
} | null;

type SidebarMenuSectionProps = {
  title: string;
  items: NavItem[];
  menuType: "main" | "others";
  isExpanded: boolean;
  isHovered: boolean;
  isMobileOpen: boolean;
  openSubmenu: OpenSubmenuState;
  isActive: (path: string) => boolean;
  onSubmenuToggle: (index: number, menuType: "main" | "others") => void;
  onSelectPath?: (path: string) => void;
};

export const SidebarMenuSection = React.memo(
  ({
    title,
    items,
    menuType,
    isExpanded,
    isHovered,
    isMobileOpen,
    openSubmenu,
    isActive,
    onSubmenuToggle,
    onSelectPath,
  }: SidebarMenuSectionProps) => {
    const { lang } = useLang();

    const showText = isExpanded || isHovered || isMobileOpen;

    if (!items.length) return null;

    return (
      <div>
        <h2
          className={`mb-4 px-2 text-xs uppercase flex leading-[20px] text-[var(--text-muted)] ${
            showText ? "justify-start" : "justify-center"
          }`}
        >
          {showText ? (
            lang === "ar" ? (title === "Menu" ? "القائمة" : "أخرى") : title
          ) : (
            <HorizontaLDots className="size-6" />
          )}
        </h2>

        <ul className="flex flex-col gap-4">
          {items.map((nav, index) => {
            const isOpen =
              openSubmenu?.type === menuType &&
              openSubmenu.index === index;

            return (
              <SidebarItemRow
                key={nav.name}
                nav={nav}
                index={index}
                menuType={menuType}
                showText={showText}
                isOpen={isOpen}
                isActive={isActive}
                onSubmenuToggle={onSubmenuToggle}
                onSelectPath={onSelectPath}
              />
            );
          })}
        </ul>
      </div>
    );
  }
);

SidebarMenuSection.displayName = "SidebarMenuSection";