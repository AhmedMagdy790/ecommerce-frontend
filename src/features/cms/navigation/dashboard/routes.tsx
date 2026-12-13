import { type RouteObject } from "react-router-dom";

export const navigationRoutes: RouteObject = {
  path: "cms/navigation",

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/NavigationPage");

        return {
          Component: module.default,
        };
      },
    },
    {
      path: ":menuId/items",
      lazy: async () => {
        const module = await import("./pages/NavigationItemsPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};