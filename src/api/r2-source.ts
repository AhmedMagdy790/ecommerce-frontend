import { r2Client } from "@/api/r2-client";
import type { SuccessApiResponse } from "@/shared/types/api.types";

export type DataSourceMode = "r2" | "hybrid" | "api";

const DEFAULT_MODE: DataSourceMode =
  (import.meta.env.VITE_DATA_MODE as DataSourceMode | undefined) ?? "hybrid";

export async function readFromSource<TData>(opts: {
  mode?: DataSourceMode;
  r2Path: string;
  apiCall: () => Promise<SuccessApiResponse<TData>>;
}): Promise<SuccessApiResponse<TData>> {
  const mode = opts.mode ?? DEFAULT_MODE;

  const fromR2 = async () => {
    const res = await r2Client.get<SuccessApiResponse<TData>>(opts.r2Path);
    return res.data;
  };

  if (mode === "r2") return fromR2();
  if (mode === "api") return opts.apiCall();

  try {
    return await fromR2();
  } catch {
    return opts.apiCall();
  }
}