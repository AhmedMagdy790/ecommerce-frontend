import { type RouteObject } from "react-router-dom";
import SystemDiagnosticsPage from "./pages/SystemDiagnosticsPage";

export const systemDiagnosticsRoutes: RouteObject = {
  path: "system-diagnostics",
  element: <SystemDiagnosticsPage />,
};
