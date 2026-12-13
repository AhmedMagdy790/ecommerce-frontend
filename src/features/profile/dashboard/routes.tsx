import type { RouteObject } from "react-router-dom";

export const profileRoutes: RouteObject = {
  path: "profile",
  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/ProfilePage");
        return { Component: module.default };
      },
    },
    {
      path: "security",
      lazy: async () => {
        const module = await import("./pages/SecurityPage");
        return { Component: module.default };
      },
    },
  ],
};