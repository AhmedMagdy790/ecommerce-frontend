import axios from "axios";
import { handleApiError } from "@/api/error";
import toast from "react-hot-toast";
import { requestCache } from "./cache/request-cache";
import { r2Client } from "./r2-client";

export type DataMode = "r2" | "hybrid" | "api";

const DATA_MODE: DataMode =
  (import.meta.env.VITE_DATA_MODE as DataMode | undefined) ?? "hybrid";

export interface SnapshotOptions {
  path: (lang: string) => string;
  fallbackToApi?: boolean;
}

export interface RequestOptions {
  showSuccess?: boolean;
  cacheKey?: string;
  ttlMs?: number;
  force?: boolean;
  invalidate?: string;
  signal?: AbortSignal;
  snapshot?: SnapshotOptions;
}

const getCurrentLang = () =>
  (typeof localStorage !== "undefined" && localStorage.getItem("app_lang")) ||
  "ar";

export const request = async <T = unknown>(
  fn: () => Promise<{ data: T }>,
  options?: RequestOptions
): Promise<T> => {
  const key = options?.cacheKey;
  const ttlMs = options?.ttlMs ?? 60_000;

  if (key && options?.force) {
    requestCache.refresh(key);
  }

  if (key && !options?.force) {
    const cached = requestCache.get<T>(key);
    if (cached !== undefined) {
      return cached;
    }

    const pending = requestCache.getPending<T>(key);
    if (pending) {
      return pending;
    }
  }

  const generation = key ? requestCache.getGeneration(key) : undefined;

  const execute = async (): Promise<T> => {
    try {
      let response: { data: T };

      const snapshot = options?.snapshot;
      
      if (snapshot && (DATA_MODE === "r2" || DATA_MODE === "hybrid")) {
        const lang = getCurrentLang();
        try {
          response = await r2Client.get<T>(snapshot.path(lang), {
            signal: options?.signal,
          });
        } catch (r2Error) {
          if (
            axios.isCancel(r2Error) ||
            options?.signal?.aborted ||
            DATA_MODE === "r2" ||
            snapshot.fallbackToApi === false
          ) {
            throw r2Error;
          }
          // Fallback للـ Backend API في وضع hybrid
          response = await fn();
        }
      } else {
        response = await fn();
      }

      if (options?.signal?.aborted) {
        throw new axios.CanceledError("Request was aborted");
      }

      if (options?.invalidate) {
        requestCache.clearPrefix(options.invalidate);
      }

      if (key && generation !== undefined) {
        requestCache.set(key, response.data, ttlMs, generation);
      }

      const payload = response.data as T & { message?: string };
      if (options?.showSuccess && payload?.message) {
        toast.success(payload.message);
      }

      return response.data;
    } catch (error) {
      if (axios.isCancel(error) || options?.signal?.aborted) {
        throw error;
      }

      handleApiError(error);
      throw error;
    }
  };

  if (!key) {
    return execute();
  }

  const promise = Promise.resolve()
    .then(execute)
    .finally(() => {
      requestCache.removePending(key, promise);
    });

  requestCache.setPending(key, promise);

  return promise;
};