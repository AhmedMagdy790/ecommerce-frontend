import { useQuery } from "@tanstack/react-query";
import { diagnosticsServices } from "../api/diagnostics.service";

export const diagnosticsKeys = {
  all: ["admin", "diagnostics"] as const,

  details: (diagnosticId: string) =>
    [...diagnosticsKeys.all, "details", diagnosticId] as const,
};

export function useDiagnosticRun(diagnosticId?: string) {
  return useQuery({
    queryKey: diagnosticsKeys.details(diagnosticId ?? ""),

    queryFn: () => {
      if (!diagnosticId) {
        throw new Error("Diagnostic ID is required.");
      }

      return diagnosticsServices.getById(diagnosticId);
    },

    enabled: Boolean(diagnosticId),

    refetchInterval: (query) => {
      const status = query.state.data?.data?.status;

      return status === "running" ? 2000 : false;
    },

    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}