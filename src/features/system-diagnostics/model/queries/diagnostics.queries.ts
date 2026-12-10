import { useQuery } from "@tanstack/react-query";

import type {
  DiagnosticRunResponse,
} from "../types/diagnostics.api";
import { diagnosticsServices } from "../../api/diagnostics.service";

export const diagnosticsKeys = {
  all: ["admin", "diagnostics"] as const,

  details: (diagnosticId: string) =>
    [...diagnosticsKeys.all, "details", diagnosticId] as const,
};

/**
 * Retrieve a diagnostics run and poll while it is running.
 */
export function useDiagnosticRun(diagnosticId?: string) {
  return useQuery({
    queryKey: diagnosticsKeys.details(diagnosticId ?? ""),

    queryFn: async () => {
      if (!diagnosticId) {
        throw new Error("Diagnostic ID is required.");
      }

      return diagnosticsServices.getById(diagnosticId);
    },

    enabled: Boolean(diagnosticId),

    refetchInterval: (query) => {
      const response = query.state.data as
        | DiagnosticRunResponse
        | undefined;

      const status = response?.data?.status;

      return status === "running" ? 2000 : false;
    },

    refetchIntervalInBackground: false,

    refetchOnWindowFocus: true,
  });
}