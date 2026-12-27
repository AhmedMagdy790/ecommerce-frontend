import type { User } from "@/features/users/model/types/user.types";
import type {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from "../model/types/auth.dto";

export interface AuthResponse {
  user: User;
  token?: string;
  accessToken?: string;
  expires_in?: number;
  refresh_token?: string;
  refresh_updated?: boolean;
}

export interface ResendVerificationDto {
  email?: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  accessTokenExpiresAt: number | null;
  lastTokenActivityAt: number | null;
  isLoading: boolean;
  isLoggingOut: boolean;
  isInitialized: boolean;
  isRefreshing: boolean;
  setUser(user: User | null): void;
  setAccessToken(accessToken: string | null): void;
  setInitialized(value: boolean): void;
  clearAuth(): void;
  initializeAuth(): Promise<void>;
  login(data: LoginDto): Promise<void>;
  createAcount(data: RegisterDto): Promise<void>;
  forgotPassword(data: ForgotPasswordDto): Promise<void>;
  resetPassword: (data: ResetPasswordDto) => Promise<void>;
  loginWithGoogle(credential: string): Promise<void>;
  resendVerificationEmail(payload?: ResendVerificationDto): Promise<void>;
  verifyEmail(verifyUrl: string): Promise<void>;
  logout(): Promise<void>;
  fetchUser(): Promise<void>;
  updateAccessToken(): Promise<string>;
  rotateAccessToken(): Promise<boolean>;
}