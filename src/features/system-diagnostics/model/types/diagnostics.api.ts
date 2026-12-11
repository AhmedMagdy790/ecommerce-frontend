import type { SuccessApiResponse } from "@/shared/types/api.types";

export type DiagnosticStatus =
  | "running"
  | "completed"
  | "degraded"
  | "failed";

export type DiagnosticCheckStatus =
  | "pending"
  | "running"
  | "passed"
  | "failed"
  | "sent"
  | "acknowledged"
  | "timeout"
  | "blocked";

export interface DiagnosticCheck {
  status: DiagnosticCheckStatus;
  message?: string;
  checked_at?: string;
  started_at?: string;
  completed_at?: string;
  browser_received?: boolean;
  acknowledged_at?: string;
  dependency?: string;
  checks?: Record<string, boolean>;
  environment?: string;
  debug_mode?: boolean;
}

/* Environment Diagnostics */

export type EnvironmentCheckStatus =
  | "passed"
  | "failed"
  | "warning"
  | "missing";

export interface EnvironmentCheck {
  status: EnvironmentCheckStatus;
  message?: string;
  expected?: string | null;
  actual?: string | boolean | number | null;
  configured?: boolean | null;
}

export type EnvironmentCheckGroup = Record<string, EnvironmentCheck>;

export interface EnvironmentChecks {
  application?: EnvironmentCheckGroup | null;
  database?: EnvironmentCheckGroup | null;
  cache?: EnvironmentCheckGroup | null;
  queue?: EnvironmentCheckGroup | null;
  reverb?: EnvironmentCheckGroup | null;
}

export interface DiagnosticChecks {
  application?: DiagnosticCheck;
  database?: DiagnosticCheck;
  cache?: DiagnosticCheck;
  queue?: DiagnosticCheck;
  reverb?: DiagnosticCheck;
  order_created_event?: DiagnosticCheck;
  environment?: EnvironmentChecks;
}

export interface DiagnosticRun {
  id: string;
  admin_id: number;
  status: DiagnosticStatus;
  checks: DiagnosticChecks;
  queue_job_id: string | null;
  queue_dispatched_at: string | null;
  queue_started_at: string | null;
  queue_completed_at: string | null;
  queue_failed_at: string | null;
  reverb_sent_at: string | null;
  reverb_acknowledged_at: string | null;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type DiagnosticRunResponse =
  SuccessApiResponse<DiagnosticRun>;