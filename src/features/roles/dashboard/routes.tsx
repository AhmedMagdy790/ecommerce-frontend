import { type RouteObject } from "react-router-dom";

export const rolesRoutes: RouteObject = {
  path: "roles",
  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/RolesPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};