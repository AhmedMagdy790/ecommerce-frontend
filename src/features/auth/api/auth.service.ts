// src/features/auth/api/auth.service.ts

import { authApi } from "@/api/client";
import type { SuccessApiResponse } from "@/shared/types/api.types";

import type {
  AuthResponse,
} from "../model/types/auth.types";

import type { ForgotPasswordDto, RegisterDto, ResetPasswordDto } from "../model/types/auth.dto";
import type { LoginFormData } from "../model/schema/loginSchema";
import type { User } from "@/features/users/model/types/user.types";

export const authServices = {
  login(payload: LoginFormData) {
    return authApi.login<
      SuccessApiResponse<AuthResponse>,
      LoginFormData
    >(payload);
  },

  loginWithGoogle(payload: { credential: string }) {
    return authApi.loginWithGoogle<
      SuccessApiResponse<AuthResponse>,
      { credential: string }
    >(payload);
  },

  register(payload: RegisterDto) {
    return authApi.register<
      SuccessApiResponse<AuthResponse>,
      RegisterDto
    >(payload);
  },

  resendVerificationEmail(payload?: { email?: string }) {
    return authApi.resendVerificationEmail<
      SuccessApiResponse<null>,
      { email?: string } | undefined
    >(payload);
  },

  verifyEmail(verifyUrl: string) {
    return authApi.verifyEmail<SuccessApiResponse<null>>(verifyUrl);
  },

  logout(accessToken: string) {
    return authApi.logout<SuccessApiResponse<null>>(accessToken);
  },

  forgotPassword(payload: ForgotPasswordDto) {
    return authApi.forgotPassword<
      SuccessApiResponse<AuthResponse>
    >(payload);
  },
  
  resetPassword(payload: ResetPasswordDto) {
    return authApi.resetPassword<
      SuccessApiResponse<null>,
      ResetPasswordDto
    >(payload);
  },

  me() {
    return authApi.me<
      SuccessApiResponse<{ user: User }>
    >();
  },

  getAccessToken() {
    return authApi.getAccessToken<
      SuccessApiResponse<AuthResponse>
    >();
  },

  refresh() {
    return authApi.refresh<
      SuccessApiResponse<AuthResponse>
    >();
  },

  rotateRefresh() {
    return authApi.rotateRefresh<
      SuccessApiResponse<AuthResponse>
    >();
  }
};

export default authServices;