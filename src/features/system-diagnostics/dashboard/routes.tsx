import { type RouteObject } from "react-router-dom";

export const systemDiagnosticsRoutes: RouteObject = {
  path: "system-diagnostics",

  lazy: async () => {
    const module = await import("./pages/SystemDiagnosticsPage");

    return {
      Component: module.default,
    };
  },
};