import { type RouteObject } from "react-router-dom";

export const cityRoutes: RouteObject = {
  path: "locations/cities",
  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/cityPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};