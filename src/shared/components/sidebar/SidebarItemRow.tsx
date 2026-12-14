import React from "react";
import { Link } from "react-router";
import { ChevronDownIcon } from "@/assets/icons";
import type { NavItem } from "../../../constants/sidebarData";
import { useLang } from "@/shared/context/LanguageContext";

const NAV_TRANSLATIONS: Record<string, { ar: string; en: string }> = {
  Dashboard: { ar: "لوحة التحكم", en: "Dashboard" },
  "Profile Settings": { ar: "إعدادات الملف الشخصي", en: "Profile Settings" },
  "E-commerce Lab": { ar: "إدارة المتجر", en: "E-commerce" },
  CMS: { ar: "إدارة المحتوى", en: "CMS" },
  Shipping: { ar: "الشحن", en: "Shipping" },
  "Payment Gateways": { ar: "بوابات الدفع", en: "Payment Gateways" },
  Managers: { ar: "المدراء", en: "Managers" },
  Customers: { ar: "العملاء", en: "Customers" },
  "Access Control": { ar: "صلاحيات الوصول", en: "Access Control" },
  Inventory: { ar: "المخزون", en: "Inventory" },
  Locations: { ar: "المواقع", en: "Locations" },
  Calendar: { ar: "التقويم", en: "Calendar" },
  Tables: { ar: "الجداول", en: "Tables" },
  Charts: { ar: "الرسوم البيانية", en: "Charts" },
  "UI Elements": { ar: "عناصر واجهة المستخدم", en: "UI Elements" },
  Authentication: { ar: "المصادقة", en: "Authentication" },
};

const SUB_ITEM_TRANSLATIONS: Record<string, { ar: string; en: string }> = {
  Ecommerce: { ar: "المتجر", en: "Ecommerce" },
  "Personal Info": { ar: "البيانات الشخصية", en: "Personal Info" },
  Security: { ar: "الأمان", en: "Security" },
  Orders: { ar: "الطلبات", en: "Orders" },
  Products: { ar: "المنتجات", en: "Products" },
  Categories: { ar: "الفئات", en: "Categories" },
  "Product Variants": { ar: "تنويعات المنتجات", en: "Product Variants" },
  Pages: { ar: "الصفحات", en: "Pages" },
  Sections: { ar: "الأقسام", en: "Sections" },
  Navigation: { ar: "التنقل", en: "Navigation" },
  Couriers: { ar: "شركات الشحن", en: "Couriers" },
  Rates: { ar: "الأسعار", en: "Rates" },
  Cities: { ar: "المدن", en: "Cities" },
  "All Gateways": { ar: "جميع البوابات", en: "All Gateways" },
  Countries: { ar: "الدول", en: "Countries" },
  "All Managers": { ar: "جميع المدراء", en: "All Managers" },
  "Add Manager": { ar: "إضافة مدير", en: "Add Manager" },
  "All Customers": { ar: "جميع العملاء", en: "All Customers" },
  "Customer Groups": { ar: "مجموعات العملاء", en: "Customer Groups" },
  "Roles & Permissions": { ar: "الأدوار والصلاحيات", en: "Roles & Permissions" },
  "Admin Users": { ar: "مستخدمو لوحة التحكم", en: "Admin Users" },
  "Stock Overview": { ar: "نظرة عامة على المخزون", en: "Stock Overview" },
};

const getLocalizedText = (
  translations: Record<string, { ar: string; en: string }>,
  name: string,
  lang: string,
) => translations[name]?.[lang === "ar" ? "ar" : "en"] ?? name;

type SidebarItemRowProps = {
  nav: NavItem;
  index: number;
  menuType: "main" | "others";
  showText: boolean;
  isOpen: boolean;
  isActive: (path: string) => boolean;
  onSubmenuToggle: (index: number, menuType: "main" | "others") => void;
  onSelectPath?: (path: string) => void;
};

export const SidebarItemRow = React.memo(({
  nav,
  index,
  menuType,
  showText,
  isOpen,
  isActive,
  onSubmenuToggle,
  onSelectPath,
}: SidebarItemRowProps) => {
  const { lang } = useLang();
  const isMainActive = nav.path ? isActive(nav.path) : false;
  const hasActiveSubItem =
    nav.subItems?.some((subItem) => isActive(subItem.path)) ?? false;

  const isRouteActive = isMainActive || hasActiveSubItem;
const isHighlighted = isRouteActive || isOpen;

  return (
    <li>
      {nav.subItems ? (
        <button
          type="button"
          onClick={() => onSubmenuToggle(index, menuType)}
          aria-expanded={isOpen}
          className={`menu-item group min-w-full overflow-hidden ${
            isHighlighted ? "menu-item-active" : "menu-item-inactive"
          } cursor-pointer ${!showText ? "md:justify-center" : "md:justify-start"}`}
        >
          <span
            className={`menu-item-icon-size ${
              isHighlighted
                ? "menu-item-icon-active"
                : "menu-item-icon-inactive"
            }`}
          >
            {nav.icon}
          </span>

          {showText && (
            <span className="menu-item-text text-nowrap">
              {getLocalizedText(NAV_TRANSLATIONS, nav.name, lang)}
            </span>
          )}

          {showText && (
            <ChevronDownIcon
              className={`ms-auto w-3 h-3 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
            />
          )}
        </button>
      ) : (
        nav.path && (
          <Link
            to={nav.path}
            onClick={() => onSelectPath?.(nav.path!)}
            className={`menu-item group ${
              isMainActive ? "menu-item-active" : "menu-item-inactive"
            }`}
          >
            <span
              className={`menu-item-icon-size ${
                isMainActive
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
              }`}
            >
              {nav.icon}
            </span>

            {showText && (
              <span className="menu-item-text">
                {getLocalizedText(NAV_TRANSLATIONS, nav.name, lang)}
              </span>
            )}
          </Link>
        )
      )}

      {nav.subItems && showText && (
        <div className={`submenu-container ${isOpen ? "open" : ""}`}>
          <ul className="mt-2 space-y-1 ms-9">
            {nav.subItems.map((subItem) => {
              const isSubActive = isActive(subItem.path);

              return (
                <li key={subItem.path || subItem.name}>
                  <Link
                    to={subItem.path}
                    onClick={() => onSelectPath?.(subItem.path)}
                    className={`menu-dropdown-item text-nowrap overflow-hidden ${
                      isSubActive
                        ? "menu-dropdown-item-active"
                        : "menu-dropdown-item-inactive"
                    }`}
                  >
                    {getLocalizedText(SUB_ITEM_TRANSLATIONS, subItem.name, lang)}

                    <span className="flex items-center gap-1 ms-auto">
                      {(subItem.new || subItem.pro) && (
                        <span
                          className={`${
                            isSubActive
                              ? "menu-dropdown-badge-active"
                              : "menu-dropdown-badge-inactive"
                          } menu-dropdown-badge`}
                        >
                          {subItem.new ? "new" : "pro"}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </li>
  );
});

SidebarItemRow.displayName = "SidebarItemRow";