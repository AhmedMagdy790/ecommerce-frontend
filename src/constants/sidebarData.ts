import React from "react";
import {
  GridIcon,
  ListIcon,
  PageIcon,
  UserCircleIcon,
} from "@/assets/icons";
import {
  Activity,
  CreditCardIcon,
  PackageIcon,
  ShieldAlertIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";

export type SubItem = {
  name: string;
  path: string;
  pro?: boolean;
  new?: boolean;
};

export type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: SubItem[];
};

export const navItems: NavItem[] = [
  {
    icon: React.createElement(GridIcon),
    name: "Dashboard",
    path: "/admin",
  },
  {
    icon: React.createElement(Activity, { className: "size-5" }),
    name: "System Diagnostics",
    path: "/admin/system-diagnostics",
  },
  {
    icon: React.createElement(UserCircleIcon),
    name: "Profile Settings",
    subItems: [
      { name: "Personal Info", path: "/admin/profile" },
      { name: "Security", path: "/admin/profile/security" },
    ],
  },
  {
    icon: React.createElement(ListIcon),
    name: "E-commerce Lab",
    subItems: [
      { name: "Orders", path: "/admin/orders" },
      { name: "Products", path: "/admin/products" },
      { name: "Categories", path: "/admin/categories" },
    ],
  },
  {
    icon: React.createElement(PageIcon),
    name: "CMS",
    subItems: [
      { name: "Pages", path: "/admin/cms/pages" },
      { name: "Sections", path: "/admin/cms/sections" },
      { name: "Navigation", path: "/admin/cms/navigation" },
    ],
  },
  {
    icon: React.createElement(TruckIcon),
    name: "Shipping",
    subItems: [
      { name: "Couriers", path: "/admin/shipping" },
      { name: "Rates", path: "/admin/shipping/rates" },
    ],
  },
  {
    icon: React.createElement(CreditCardIcon, { className: "size-5" }),
    name: "Payment Gateways",
    subItems: [{ name: "All Gateways", path: "/admin/payment-gateways" }],
  },
  {
    icon: React.createElement(UsersIcon, { className: "size-5" }),
    name: "Managers",
    subItems: [{ name: "All Managers", path: "/admin/managers" }],
  },
  {
    icon: React.createElement(UsersIcon, { className: "size-5" }),
    name: "Customers",
    subItems: [{ name: "All Customers", path: "/admin/users" }],
  },
  {
    icon: React.createElement(ShieldAlertIcon, { className: "size-5" }),
    name: "Access Control",
    subItems: [{ name: "Roles & Permissions", path: "/admin/roles" }],
  },
  {
    icon: React.createElement(PackageIcon),
    name: "Inventory",
    subItems: [{ name: "Stock Overview", path: "/admin/inventory" }],
  },
  {
    icon: React.createElement(PageIcon),
    name: "Locations",
    subItems: [
      { name: "Countries", path: "/admin/locations/countries" },
      { name: "Cities", path: "/admin/locations/cities" },
    ],
  }
];

export const othersItems: NavItem[] = [];
