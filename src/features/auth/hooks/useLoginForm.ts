import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthStore } from "../model/store/useAuthStore";
import { loginSchema, type LoginFormData } from "../model/schema/loginSchema";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useLoginForm = () => {
  const { t } = useTranslation("auth");

  const login = useAuthStore((state) => state.login);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const methods = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onTouched",
  });

  const onFormSubmit = async (data: LoginFormData) => {
    if (isSubmitting) return;

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await login(data);
      methods.reset();
    } catch (err: unknown) {
      setSubmitError(
        getErrorMessage(
          err,
          t("login.error", "Invalid email or password. Please try again.")
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    methods,
    onSubmit: methods.handleSubmit(onFormSubmit),
    isLoading: isSubmitting,
    submitError,
  };
};