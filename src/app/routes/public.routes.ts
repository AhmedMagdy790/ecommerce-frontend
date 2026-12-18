// src/routes/publicRoutes.ts
import { lazy } from "react";
import type { RouteObject } from "react-router";

import UserLayout from "@/app/layouts/UserLayout";
import { CheckoutGuard } from "@/features/checkout/components/CheckoutGuard";
import { AuthGuard } from "../Guard/AuthGuard";
import CategoryRoute from "./CategoryRoute";
import { CheckoutUpdateLock } from "@/features/checkout/components/CheckoutUpdateLock";
import PublicErrorBoundary from "../layouts/PublicErrorBoundary";

const ProductPage = lazy(() => import("@/features/product/public/pages/ProductPage"));
const DynamicCmsPage = lazy(() => import("@/pages/CMS/DynamicPage"));
const ShopPage = lazy(() => import("@/features/Shop/ShopPage"));
const CartPage = lazy(() => import("@/pages/Cart/CartPage"));
const CheckoutPage = lazy(() => import("@/features/checkout/pages/CheckoutPage"));
const OrderSuccessPage = lazy(() => import("@/pages/Order/OrderSuccessPage"));
const OrderDetailsPage = lazy(() => import("@/pages/Order/OrderDetailsPage"));
const ProfilePage = lazy(() => import("@/pages/Profile/Pages/ProfilePage"));
const ProfileOverviewPage = lazy(() => import("@/pages/Profile/Pages/ProfileOverviewPage"));
const SecurityPage = lazy(() => import("@/pages/Profile/Pages/SecurityPage"));
const MyOrdersPage = lazy(() => import("@/pages/Profile/Pages/MyOrdersPage"));
const AddressPage = lazy(() => import("@/pages/Profile/Pages/AddressPage"));
const AddressFormPage = lazy(() => import("@/pages/Profile/Pages/AddressFormPage"));
const WishlistPage = lazy(() => import("@/features/wishlist/pages/WishlistPage"));

// const PayPalReturnPage = lazy(() =>
//   import("@/features/checkout/pages/payment/paypal/PayPalReturnPage")
// );
// const PayPalCancelPage = lazy(() =>
//   import("@/features/checkout/pages/payment/paypal/PayPalCancelPage")
// );
const StripeReturnPage = lazy(() =>
  import("@/features/checkout/pages/payment/stripe/StripeReturnPage")
);
const StripeCancelPage = lazy(() =>
  import("@/features/checkout/pages/payment/stripe/StripeCancelPage")
);

export const publicRoutes: RouteObject = {
  path: "/",
  Component: UserLayout,
  ErrorBoundary: PublicErrorBoundary,
  children: [
    { index: true, Component: DynamicCmsPage },
    { path: "shop", Component: ShopPage },
    { path: "products", Component: ShopPage },
    { path: "categories", Component: ShopPage },
    { path: "categories/:slug", Component: CategoryRoute },
    { path: "products/:slug", Component: ProductPage },
    { path: "cart", Component: CartPage },

    { path: "order/success/:id", Component: OrderSuccessPage },
    { path: "orders/:id", Component: OrderDetailsPage },

    {
      Component: CheckoutUpdateLock,
      children: [
        {
          Component: CheckoutGuard,
          children: [
            { path: "checkout", Component: CheckoutPage },
          ],
        },
        {
          path: "checkout/payment/stripe/return",
          Component: StripeReturnPage,
        },
        {
          path: "checkout/payment/stripe/cancel",
          Component: StripeCancelPage,
        },
      ],
    },

    // { path: "checkout/payment/paypal/return", Component: PayPalReturnPage },
    // { path: "checkout/payment/paypal/cancel", Component: PayPalCancelPage },

    { path: "pages/:slug", Component: DynamicCmsPage },

    {
      Component: AuthGuard,
      children: [
        { path: "wishlist", Component: WishlistPage },
        { path: "profile", Component: ProfileOverviewPage },
        { path: "settings", Component: ProfileOverviewPage },
        { path: "settings/profile", Component: ProfilePage },
        { path: "settings/security", Component: SecurityPage },
        { path: "settings/orders", Component: MyOrdersPage },
        { path: "orders", Component: MyOrdersPage },
        { path: "settings/address", Component: AddressPage },
        { path: "settings/addresses/new", Component: AddressFormPage },
      ],
    },
  ],
};