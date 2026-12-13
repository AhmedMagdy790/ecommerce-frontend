import { type RouteObject } from "react-router-dom";

export const inventoryRoutes: RouteObject = {
  path: "inventory",

  lazy: async () => {
    const module = await import("./components/InventoryLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("../dashboard/pages/InventoryPage");

        return {
          Component: module.default,
        };
      },
    },
    {
      path: ":id",
      lazy: async () => {
        const module = await import("./pages/InventoryDetailsPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};