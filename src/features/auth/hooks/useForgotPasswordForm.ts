import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  getErrorMessage
} from "@/api/error";

import { useAuthStore } from "../model/store/useAuthStore";

import {
  forgotPasswordSchema,
  type ForgotPasswordFormData,
} from "../model/schema/forgotPasswordSchema";
import { handleServerErrors } from "@/shared/utils/handleServerError";

export const useForgotPasswordForm = () => {
  const { t } = useTranslation("auth");
  const { forgotPassword, isLoading } = useAuthStore();

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const methods = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
    mode: "onTouched",
  });

  const onFormSubmit = async (data: ForgotPasswordFormData) => {
    setSubmitError(null);
    setIsSuccess(false);

    try {
      await forgotPassword(data);
      setIsSuccess(true);
    } catch (error: unknown) {
      const handled = handleServerErrors(
        error,
        methods.setError,
        ["email"]
      );

      if (!handled) {
        setSubmitError(
          getErrorMessage(error, t("unexpectedError"))
        );
      }
    }
  };

  return {
    methods,
    onSubmit: methods.handleSubmit(onFormSubmit),
    isLoading,
    isSuccess,
    submitError,
  };
};