import axios from "axios";
import { r2Client } from "@/api/r2-client";
import type { SuccessApiResponse } from "@/shared/types/api.types";

export type DataSourceMode = "r2" | "hybrid" | "api";

const DEFAULT_MODE: DataSourceMode =
  (import.meta.env.VITE_DATA_MODE as DataSourceMode | undefined) ?? "hybrid";

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (axios.isCancel(error)) return true;

  if (error instanceof DOMException && error.name === "AbortError") {
    return true;
  }

  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "ERR_CANCELED"
  );
}

export async function readFromSource<TData>(opts: {
  mode?: DataSourceMode;
  r2Path: string;
  signal?: AbortSignal;
  apiCall: (signal?: AbortSignal) => Promise<SuccessApiResponse<TData>>;
}): Promise<SuccessApiResponse<TData>> {
  const mode = opts.mode ?? DEFAULT_MODE;
  const signal = opts.signal;

  if (signal?.aborted) {
    throw new axios.CanceledError("Request was aborted");
  }

  const fromR2 = async () => {
    const res = await r2Client.get<SuccessApiResponse<TData>>(opts.r2Path, {
      signal,
    });
    return res.data;
  };

  if (mode === "r2") return fromR2();
  if (mode === "api") return opts.apiCall(signal);

  try {
    return await fromR2();
  } catch (error) {
    if (isAbortError(error, signal)) {
      throw error;
    }

    return opts.apiCall(signal);
  }
}