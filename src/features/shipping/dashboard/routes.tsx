import { type RouteObject } from "react-router-dom";

export const shippingRoutes: RouteObject = {
  path: "shipping",

  lazy: async () => {
    const module = await import("./components/ShippingLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/ShippingCouriersPage");

        return {
          Component: module.default,
        };
      },
    },
    {
      path: "rates",
      lazy: async () => {
        const module = await import("./pages/ShippingRatesPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};