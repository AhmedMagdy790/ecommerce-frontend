import { isAxiosError } from "axios";

import { AppError } from "./app-error";
import type { ErrorCode } from "./error-codes";

export function isAppError(
  error: unknown,
  code?: ErrorCode
): error is AppError {
  if (!(error instanceof AppError)) {
    return false;
  }

  return code ? error.code === code : true;
}

export function getErrorCode(error: unknown): string | null {
  if (isAppError(error)) {
    return error.code;
  }

  if (isAxiosError(error)) {
    return error.response?.data?.code ?? null;
  }

  return null;
}

export function isErrorCode(
  error: unknown,
  code: string
): boolean {
  return getErrorCode(error) === code;
}