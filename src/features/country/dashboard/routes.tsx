import { type RouteObject } from "react-router-dom";

export const countryRoutes: RouteObject = {
  path: "locations/countries",

  children: [
    {
      index: true,
      lazy: async () => {
        const module = await import("./pages/CountryListPage");

        return {
          Component: module.default,
        };
      },
    },
  ],
};
