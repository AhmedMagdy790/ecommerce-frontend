import { type RouteObject } from "react-router-dom";

export const categoryRoutes: RouteObject = {
  path: "categories",

  lazy: async () => {
    const module = await import("./components/CategoryLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/CategoryPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};