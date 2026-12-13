import { AxiosError } from 'axios';
import toast from 'react-hot-toast';

interface BackendError {
  message: string;
  code?: string;
  type?: string;
  errors?: Record<string, string[]>;
}

// Errors that should not be displayed to the user
const SILENT_ERROR_CODES = new Set<string>([
  'REFRESH_TOKEN_MISSING',
  // Add more codes here
]);


const ERROR_MESSAGES: Record<string, string> = {
  INVALID_REFRESH_TOKEN: 'انتهت صلاحية الجلسة',
  INSUFFICIENT_STOCK: 'الكمية المطلوبة غير متوفرة',
  ORDER_ALREADY_PAID: 'هذا الطلب تم دفعه بالفعل',
  PAYMENT_FAILED: 'فشلت عملية الدفع',
};

export const handleApiError = (error: unknown) => {
  if (!(error instanceof AxiosError)) {
    console.error('Unknown Error:', error);
    return;
  }

  if (
    !error.response ||
    error.code === 'ERR_NETWORK' ||
    error.message === 'Network Error'
  ) {
    toast.error(
      'عذراً، تعذر الاتصال بالسيرفر. يرجى التحقق من اتصالك.',
      { id: 'global-network-error' }
    );
    return;
  }

  const status = error.response.status;
  const data = error.response.data as BackendError;

  // Ignore selected errors
  if (data?.code && SILENT_ERROR_CODES.has(data.code)) {
    return;
  }

  if (status === 422 && data?.errors) {
    const firstError = Object.values(data.errors).flat()[0];

    if (firstError) {
      toast.error(firstError, { id: 'validation-error' });
    }
    return;
  }

  if (status === 403) {
    toast.error(
      ERROR_MESSAGES[data?.code ?? ''] ??
      'ليس لديك صلاحية للقيام بهذا الإجراء',
      { id: 'forbidden-error' }
    );
    return;
  }

  const errorMessage =
    ERROR_MESSAGES[data?.code ?? ''] ??
    data?.message ??
    'حدث خطأ غير متوقع، يرجى المحاولة لاحقاً';

  toast.error(errorMessage, { id: 'general-server-error' });
};

export const getErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (error instanceof AxiosError) {
    const data = error.response?.data;

    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }

    if (typeof data?.error === "string" && data.error.trim()) {
      return data.error;
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallback;
};