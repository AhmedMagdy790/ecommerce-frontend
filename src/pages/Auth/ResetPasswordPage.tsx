import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuthStore } from "@/features/auth/model/store/useAuthStore";
import PageMeta from "@/shared/components/PageMeta";
import { ResetPasswordForm } from "@/features/auth/components/ResetPasswordForm";

export default function ResetPasswordPage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const token = searchParams.get("token") ?? "";
    const email = searchParams.get("email") ?? "";

    useEffect(() => {
        if (isAuthenticated) {
            navigate("/admin", { replace: true });
        }
    }, [isAuthenticated, navigate]);

    return (
        <>
            <PageMeta
                title="Reset Password"
                description="Create a new password for your account"
            />

            <ResetPasswordForm token={token} email={email} />
        </>
    );
}