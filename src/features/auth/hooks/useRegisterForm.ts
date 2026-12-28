// src/features/auth/hooks/useRegisterForm.ts

import { useState } from "react";
import { useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAuthStore } from "../model/store/useAuthStore";
import type { RegisterDto } from "../model/types/auth.dto";
import { registerSchema } from "../model/schema/registerSchema";
import { getErrorMessage } from "@/shared/utils/handleServerError";

export const useRegisterForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createAcount, isLoading } = useAuthStore();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const methods = useForm<RegisterDto>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      password_confirmed: "",
    },
    mode: "onTouched",
  });

  const onFormSubmit = async (data: RegisterDto) => {
    setSubmitError(null);

    try {
      await createAcount(data);

      navigate("/auth/check-email", {
        replace: true,
        state: { email: data.email, justRegistered: true },
      });
    } catch (error: unknown) {
      setSubmitError(
        getErrorMessage(error, t("An unexpected error occurred"))
      );
    }
  };

  return {
    methods,
    onSubmit: methods.handleSubmit(onFormSubmit),
    isLoading,
    submitError,
  };
};