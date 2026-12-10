import { useMutation } from "@tanstack/react-query";

import { diagnosticsServices } from "../api/diagnostics.service";

export function useRunDiagnostics() {
  return useMutation({
    mutationFn: () => diagnosticsServices.run(),
  });
}