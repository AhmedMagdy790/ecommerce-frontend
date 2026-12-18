
import { handleApiError } from "@/api/error";
import toast from "react-hot-toast";
import { requestCache } from "./cache/request-cache";
import axios from "axios";

export interface RequestOptions {
  showSuccess?: boolean;
  cacheKey?: string;
  ttlMs?: number;
  force?: boolean;
  invalidate?: string;
  signal?: AbortSignal;
}

export const request = async <T = unknown>(
  fn: () => Promise<{ data: T }>,
  options?: RequestOptions
): Promise<T> => {
  const key = options?.cacheKey;
  const ttlMs = options?.ttlMs ?? 60_000;

  // Force يعني طلب جديد فعلًا، وليس مجرد تجاوز قراءة Cache.
  if (key && options?.force) {
    requestCache.refresh(key);
  }

  // قراءة Cache
  if (key && !options?.force) {
    const cached = requestCache.get<T>(key);

    if (cached !== undefined) {
      return cached;
    }

    // إعادة استخدام الطلب الجاري
    const pending = requestCache.getPending<T>(key);

    if (pending) {
      return pending;
    }
  }

  // نحفظ الجيل الحالي للطلب.
  const generation = key
    ? requestCache.getGeneration(key)
    : undefined;

  const execute = async (): Promise<T> => {
    try {
      const response = await fn();

      if (options?.signal?.aborted) {
        throw new axios.CanceledError("Request was aborted");
      }

      // إبطال Cache بعد نجاح العملية.
      if (options?.invalidate) {
        requestCache.clearPrefix(options.invalidate);
      }

      if (key && generation !== undefined) {
        requestCache.set(
          key,
          response.data,
          ttlMs,
          generation
        );
      }

      const payload = response.data as T & {
        message?: string;
      };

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