import type { RouteObject } from "react-router-dom";

export const userRoutes: RouteObject = {
  path: "users",

  lazy: async () => {
    const module = await import("./pages/UsersPage");

    return {
      Component: module.default,
    };
  },
};