import { type RouteObject } from "react-router-dom";

export const productRoutes: RouteObject = {
  path: "products",

  lazy: async () => {
    const module = await import("./layout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/ProductPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};