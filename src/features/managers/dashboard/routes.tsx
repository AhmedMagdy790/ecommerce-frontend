import { type RouteObject } from "react-router-dom";

export const managerRoutes: RouteObject = {
  path: "managers",

  lazy: async () => {
    const module = await import("./components/ManagerLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/ManagerPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};