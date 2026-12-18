import type {
  FieldValues,
  Path,
  UseFormSetError,
} from "react-hook-form";
import axios from "axios";

type ErrorStateSetter = (
  partial: { error: string | null }
) => void;

export const handleStoreError = (
  error: unknown,
  defaultMessage: string,
  set: ErrorStateSetter
): never => {
  const message = getErrorMessage(error, defaultMessage);

  set({ error: message });

  throw error;
};

export const handleServerErrors = <T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields?: Path<T>[]
): boolean => {
  if (!axios.isAxiosError(error)) return false;

  const { status, data } = error.response ?? {};

  if (
    status !== 422 ||
    !data?.errors ||
    Object.keys(data.errors).length === 0
  ) {
    return false;
  }

  Object.entries(data.errors).forEach(([field, messages]) => {
    const message =
      Array.isArray(messages) && messages.length > 0
        ? String(messages[0])
        : "Invalid value";

    const isKnownField = fields?.includes(field as Path<T>);

    setError(
      isKnownField ? (field as Path<T>) : ("root" as Path<T>),
      {
        type: "server",
        message,
      }
    );
  });

  return true;
};

export function getErrorMessage(
  error: unknown,
  fallbackMessage: string
): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;
    const serverError = error.response?.data?.error;

    if (typeof message === "string" && message.trim()) return message;
    if (typeof serverError === "string" && serverError.trim()) return serverError;

    return fallbackMessage;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallbackMessage;
}