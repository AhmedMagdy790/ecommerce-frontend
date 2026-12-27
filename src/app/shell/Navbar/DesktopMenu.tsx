import { NavLink, useLocation } from "react-router-dom";
import { useLang } from "@/shared/context/LanguageContext";
import type { NavLinkItem } from "@/features/cms/navigation/model/types/navigation.types";
import type { TranslatedText } from "@/shared/types/types";

export interface HeaderNavMenu {
  id: number;
  name: TranslatedText | string;
  location: string;
  isActive: boolean;
  items: NavLinkItem[];
}

interface DesktopMenuProps {
  links?: HeaderNavMenu | null;
  isLoading: boolean;
  currentSlug?: string;
}

const resolveTitle = (
  title: TranslatedText | string,
  isRTL: boolean
): string => {
  if (typeof title === "string") return title;
  return isRTL
    ? title.ar || title.en || ""
    : title.en || title.ar || "";
};

export default function DesktopMenu({
  links,
  isLoading,
  currentSlug,
}: DesktopMenuProps) {
  const { isRTL } = useLang();
  const location = useLocation();

  const navItems = [...(links?.items ?? [])].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );

  const normalizePath = (path: string): string =>
    path.trim().replace(/^\/+|\/+$/g, "");

  const isCustomActive = (item: NavLinkItem): boolean => {
    const href = item.href ?? "";
    if (currentSlug) {
      const cleanHref = normalizePath(href);
      const cleanSlug = normalizePath(currentSlug);
      if (cleanHref && cleanHref === cleanSlug) {
        return true;
      }
    }
    return location.pathname === href;
  };

  const getButtonStyles = (isActive: boolean): string =>
    [
      "relative inline-flex items-center justify-center",
      "whitespace-nowrap rounded-full",
      "px-4 py-2 xl:px-5",
      "text-sm transition-colors duration-200",
      "focus-visible:outline-2 focus-visible:outline-offset-2",
      "focus-visible:outline-primary",
      isActive
        ? "bg-background font-semibold text-text-primary shadow-xs"
        : "font-medium text-text-secondary hover:bg-surface-hover hover:text-text-primary",
    ].join(" ");

  if (isLoading) {
    return (
      <div
        dir={isRTL ? "rtl" : "ltr"}
        className="hidden lg:flex items-center gap-1 rounded-full border border-border bg-surface-secondary p-1 shadow-xs"
        aria-hidden="true"
      >
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-8 w-20 animate-pulse rounded-full bg-surface"
          />
        ))}
      </div>
    );
  }

  if (!links?.isActive || navItems.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={isRTL ? "القائمة الرئيسية" : "Main navigation"}
      dir={isRTL ? "rtl" : "ltr"}
      className="hidden lg:flex items-center gap-1 rounded-full border border-border bg-surface-secondary p-1 shadow-xs"
    >
      {navItems
        .filter((item) => item.isActive)
        .map((item) => {
          const customActive = isCustomActive(item);
          const label = resolveTitle(item.title, isRTL);
          const fontStyle = {
            fontFamily: isRTL ? "var(--font-arabic)" : "var(--font-sans)",
          };

          if (item.isExternal) {
            return (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={getButtonStyles(false)}
                style={fontStyle}
              >
                {label}
              </a>
            );
          }

          return (
            <NavLink
              key={item.id}
              to={item.href}
              end={item.href === "/"}
              className={({ isActive }) =>
                getButtonStyles(isActive || customActive)
              }
              style={fontStyle}
            >
              {label}
            </NavLink>
          );
        })}
    </nav>
  );
}