import { type RouteObject } from "react-router-dom";

export const pageRoutes: RouteObject = {
  path: "cms",

  lazy: async () => {
    const module = await import("./components/PageLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      path: "pages",
      lazy: async () => {
        const module = await import("./pages/PagePage");

        return {
          Component: module.default,
        };
      },
    },
    {
      path: "pages/:id/builder",
      lazy: async () => {
        const module = await import("./pages/PageBuilderPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};