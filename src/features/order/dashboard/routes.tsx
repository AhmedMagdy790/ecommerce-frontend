import { type RouteObject } from "react-router-dom";

export const orderRoutes: RouteObject = {
  path: "orders",

  lazy: async () => {
    const module = await import("./components/OrderLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./Page/OrderPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};