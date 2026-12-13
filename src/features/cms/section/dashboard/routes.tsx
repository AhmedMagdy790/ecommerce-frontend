import { type RouteObject } from "react-router-dom";

export const sectionRoutes: RouteObject = {
  path: "cms",

  lazy: async () => {
    const module = await import("./components/SectionLayout");

    return {
      Component: module.default,
    };
  },

  children: [
    {
      path: "sections",
      lazy: async () => {
        const module = await import("./pages/SectionPage");

        return {
          Component: module.default,
        };
      },
    },
    {
      path: "sections/:sectionId/items",
      lazy: async () => {
        const module = await import("./pages/SectionItemPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};