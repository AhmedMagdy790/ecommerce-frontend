import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAuthStore } from "../model/store/useAuthStore";
import {
    resetPasswordSchema,
    type ResetPasswordFormData,
} from "../model/schema/resetPasswordSchema";

interface UseResetPasswordFormProps {
    token: string;
    email: string;
}

export const useResetPasswordForm = ({
    token,
    email,
}: UseResetPasswordFormProps) => {
    const { t } = useTranslation();

    const resetPassword = useAuthStore((state) => state.resetPassword);
    const isLoading = useAuthStore((state) => state.isLoading);

    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isSuccess, setIsSuccess] = useState(false);

    const methods = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            password: "",
            password_confirmation: "",
        },
        mode: "onTouched",
    });

    const onFormSubmit = async (data: ResetPasswordFormData) => {
        setSubmitError(null);
        setIsSuccess(false);

        try {
            await resetPassword({
                email,
                token,
                password: data.password,
                password_confirmation: data.password_confirmation,
            });

            setIsSuccess(true);
        } catch (err: unknown) {
            const responseMessage = (
                err as {
                    response?: {
                        data?: {
                            message?: unknown;
                        };
                    };
                } | null
            )?.response?.data?.message;

            const errorMessage =
                (typeof responseMessage === "string" && responseMessage) ||
                t("auth.unexpectedError");

            setSubmitError(errorMessage);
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