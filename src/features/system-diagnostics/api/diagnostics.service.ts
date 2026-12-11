import { adminApi } from "@/api/client";

import type {
  DiagnosticRunResponse,
} from "../model/types/diagnostics.api";

export const diagnosticsServices = {
  /**
   * Start a new diagnostics run.
   */
  run() {
    return adminApi.runDiagnostics<DiagnosticRunResponse>();
  },

  /**
   * Retrieve a diagnostics run by ID.
   */
  getById(diagnosticId: string) {
    return adminApi.getDiagnostics<DiagnosticRunResponse>(
      diagnosticId
    );
  },

  /**
   * Trigger a Reverb test event after subscribing to the private channel.
   */
  testReverb(diagnosticId: string) {
    return adminApi.testReverb<DiagnosticRunResponse>(diagnosticId);
  },

  /**
   * Acknowledge browser receipt of the Reverb event.
   */
  acknowledgeReverb(diagnosticId: string) {
    return adminApi.acknowledgeReverb<DiagnosticRunResponse>(
      diagnosticId
    );
  },

  /**
   * Broadcast a test-only order-created event.
   */
  testOrderCreatedEvent(diagnosticId: string) {
    return adminApi.testOrderCreatedEvent<DiagnosticRunResponse>(
      diagnosticId
    );
  },

  /**
   * Acknowledge browser receipt of the test event.
   */
  acknowledgeOrderCreatedEvent(diagnosticId: string) {
    return adminApi.acknowledgeOrderCreatedEvent<DiagnosticRunResponse>(
      diagnosticId
    );
  },
};