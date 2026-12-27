import { create } from "zustand";
import { authServices } from "@/features/auth/api/auth.service";
import type { AuthState as IAuthState } from "@/features/auth/types/auth.types";
import type {
    ForgotPasswordDto,
    RegisterDto,
    ResetPasswordDto
} from "@/features/auth/model/types/auth.dto";
import { getTokenExpiration } from "../../hooks/useTokenExpiration";
import { clearLastTokenActivity, saveLastTokenActivity } from "../../utils/auth.utils";
import { broadcastAuthEvent } from "../../utils/authChannel";
import { handleGlobalError } from "@/shared/errors/handleGlobalError";
import type { User } from "@/features/users/model/types/user.types";
import type { LoginCredentials } from "../types/auth.types";
import { AppError } from "@/shared/errors/app-error";
import { ERROR_CODES } from "@/shared/errors/error-codes";


let refreshPromise: Promise<string> | null = null;

let authOperationVersion = 0;

const isCurrentAuthOperation = (version: number) =>
  authOperationVersion === version;


export const useAuthStore = create<IAuthState>()(
    (set, get) => ({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        isLoggingOut: false,
        isInitialized: false,
        
        isRefreshing: false,
        accessTokenExpiresAt: null,
        lastTokenActivityAt: null,
        

        setUser: (user: User) => set({ user, isAuthenticated: !!user }),
        
        setAccessToken: (accessToken: string | null) => set({ accessToken }),
        
        setInitialized: (val: boolean) => set({ isInitialized: val }),

        clearAuth: () => {
            authOperationVersion++;
            refreshPromise = null;

            clearLastTokenActivity();

            set({
                user: null,
                accessToken: null,
                isAuthenticated: false,
                accessTokenExpiresAt: null,
                lastTokenActivityAt: null,
                isInitialized: true,
                isRefreshing: false,
                isLoading: false,
            });
        },
                
        initializeAuth: async () => {
            if (
                get().isInitialized ||
                get().isRefreshing ||
                get().isLoggingOut
            ) {
                return;
            }

            const operationVersion = authOperationVersion;

            set({ isRefreshing: true });

            try {
                const response = await authServices.getAccessToken();

                if (!isCurrentAuthOperation(operationVersion)) {
                    return;
                }

                const { accessToken, expires_in } = response.data;
                const expiresInSeconds = Number(expires_in);

                if (
                    !accessToken ||
                    !Number.isFinite(expiresInSeconds) ||
                    expiresInSeconds <= 0
                ) {
                    throw new Error("Invalid access token response");
                }

                set({
                    accessToken,
                    accessTokenExpiresAt: getTokenExpiration(expiresInSeconds),
                    lastTokenActivityAt: saveLastTokenActivity(),
                });

                const meResponse = await authServices.me();

                if (!isCurrentAuthOperation(operationVersion)) {
                    return;
                }

                const { user } = meResponse.data;

                if (!user) {
                    throw new Error("User data missing from /auth/me");
                }

                set({
                    user,
                    isAuthenticated: true,
                    isInitialized: true,
                });
            } catch (error: unknown) {
                if (!isCurrentAuthOperation(operationVersion)) {
                    return;
                }

                handleGlobalError(error, {
                    context: "auth-init",
                });

                clearLastTokenActivity();

                set({
                    user: null,
                    accessToken: null,
                    accessTokenExpiresAt: null,
                    lastTokenActivityAt: null,
                    isAuthenticated: false,
                });
            } finally {
                if (isCurrentAuthOperation(operationVersion)) {
                    set({
                        isInitialized: true,
                        isRefreshing: false,
                    });
                }
            }
        },
       
        login: async (data: LoginCredentials) => {
            const operationVersion = ++authOperationVersion;
            refreshPromise = null;

            set({ isLoading: true });

            try {
                const response = await authServices.login(data);

                if (!isCurrentAuthOperation(operationVersion)) {
                    throw new AppError(
                        ERROR_CODES.OPERATION_CANCELLED,
                        "Login operation was cancelled"
                    );
                }

                const { user, accessToken, expires_in } = response.data;
                const expiresInSeconds = Number(expires_in);

                if (
                    !accessToken ||
                    !user ||
                    !Number.isFinite(expiresInSeconds) ||
                    expiresInSeconds <= 0
                ) {
                    throw new Error("بيانات الدخول غير مكتملة");
                }

                set({
                    accessToken,
                    user,
                    lastTokenActivityAt: saveLastTokenActivity(),
                    accessTokenExpiresAt: getTokenExpiration(expiresInSeconds),
                    isAuthenticated: true,
                    isInitialized: true,
                    isLoggingOut: false,
                    isRefreshing: false,
                });

                broadcastAuthEvent("LOGIN");
            } finally {
                if (isCurrentAuthOperation(operationVersion)) {
                    set({ isLoading: false });
                }
            }
        },

        resendVerificationEmail: async (payload?: { email?: string }) => {
            set({ isLoading: true });

            try {
                await authServices.resendVerificationEmail(payload);
            } finally {
                set({ isLoading: false });
            }
        },

        verifyEmail: async (verifyUrl: string) => {
            const operationVersion = authOperationVersion;
            set({ isLoading: true });

            try {
                await authServices.verifyEmail(verifyUrl);

                if (!isCurrentAuthOperation(operationVersion)) {
                    return;
                }

                // Refresh user data if authenticated so email_verified_at is up to date
                if (get().isAuthenticated) {
                    await get().fetchUser();
                }
            } finally {
                if (isCurrentAuthOperation(operationVersion)) {
                    set({ isLoading: false });
                }
            }
        },

        loginWithGoogle: async (credential: string) => {
            const operationVersion = ++authOperationVersion;
            refreshPromise = null;

            set({ isLoading: true });

            try {
                const response = await authServices.loginWithGoogle({
                    credential,
                });

                if (!isCurrentAuthOperation(operationVersion)) {
                    throw new AppError(
                        ERROR_CODES.OPERATION_CANCELLED,
                        "Google login operation was cancelled"
                    );
                }

                const { user, accessToken, expires_in } = response.data;
                const expiresInSeconds = Number(expires_in);

                if (
                    !accessToken ||
                    !user ||
                    !Number.isFinite(expiresInSeconds) ||
                    expiresInSeconds <= 0
                ) {
                    throw new Error("Google login response is incomplete");
                }

                set({
                    accessToken,
                    user,
                    lastTokenActivityAt: saveLastTokenActivity(),
                    accessTokenExpiresAt: getTokenExpiration(expiresInSeconds),
                    isAuthenticated: true,
                    isInitialized: true,
                    isLoggingOut: false,
                    isRefreshing: false,
                });

                broadcastAuthEvent("LOGIN");
            } finally {
                if (isCurrentAuthOperation(operationVersion)) {
                    set({ isLoading: false });
                }
            }
        },

        logout: async () => {
            authOperationVersion++;
            refreshPromise = null;
            const accessToken = get().accessToken;

            set({
                isLoggingOut: true,
            });

            clearLastTokenActivity();

            set({
                user: null,
                accessToken: null,
                accessTokenExpiresAt: null,
                lastTokenActivityAt: null,
                isAuthenticated: false,
                isInitialized: true,
                isRefreshing: false,
                isLoading: false,
                isLoggingOut: true,
            });

            broadcastAuthEvent("LOGOUT");

            // Revoke server session in background
            if (accessToken) {
                void authServices.logout(accessToken).catch((error) => {
                    console.error("Server logout failed:", error);
                });
            }
        },

        createAcount: async (data: RegisterDto) => {
            const operationVersion = ++authOperationVersion;
            refreshPromise = null;

            set({ isLoading: true });

            try {
                await authServices.register(data);

                if (!isCurrentAuthOperation(operationVersion)) {
                    throw new AppError(
                        ERROR_CODES.OPERATION_CANCELLED,
                        "Registration operation was cancelled"
                    );
                }
            } finally {
                if (isCurrentAuthOperation(operationVersion)) {
                    set({ isLoading: false });
                }
            }
        },


        forgotPassword: async (data: ForgotPasswordDto) => {
            set({ isLoading: true });

            try {
                await authServices.forgotPassword(data);
            } finally {
                set({ isLoading: false });
            }
        },

        resetPassword: async (data: ResetPasswordDto) => {
            set({ isLoading: true });

            try {
                await authServices.resetPassword(data);
                return;
            } finally {
                set({ isLoading: false });
            }
        },

        fetchUser: async () => {
            const operationVersion = authOperationVersion;

            try {
                const response = await authServices.me();

                if (!isCurrentAuthOperation(operationVersion)) {
                    return;
                }

                const { user } = response.data;

                if (!user) {
                    throw new Error("User data missing from /auth/me");
                }

                set({
                    user,
                    isAuthenticated: true,
                });
            } catch (error) {
                if (!isCurrentAuthOperation(operationVersion)) {
                    return;
                }

                throw error;
            }
        },
        
        updateAccessToken: async () => {
            if (refreshPromise) {
                return refreshPromise;
            }

            const operationVersion = authOperationVersion;

            const request = (async () => {
                const response = await authServices.getAccessToken();

                if (!isCurrentAuthOperation(operationVersion)) {
                    return "";
                }

                const { accessToken, expires_in } = response.data;
                const expiresInSeconds = Number(expires_in);

                if (
                    !accessToken ||
                    !Number.isFinite(expiresInSeconds) ||
                    expiresInSeconds <= 0
                ) {
                    throw new Error("Invalid access token response");
                }

                set({
                    accessToken,
                    accessTokenExpiresAt: getTokenExpiration(expiresInSeconds),
                    lastTokenActivityAt: saveLastTokenActivity()
                });

                return accessToken;
            })();

            refreshPromise = request;

            try {
                return await request;
            } finally {
                if (refreshPromise === request) {
                    refreshPromise = null;
                }
            }
        },


        rotateAccessToken: async () => {
            const operationVersion = authOperationVersion;

            const response = await authServices.rotateRefresh();

            if (!isCurrentAuthOperation(operationVersion)) {
                return false;
            }

            return response.data.refresh_updated === true;
        },
    })
    // persist(
    //     // {
    //     //     name: "auth-storage",
    //     //     partialize: (state) => ({ 
    //     //         accessToken: state.accessToken,
    //     //         user: state.user,
    //     //         isAuthenticated: state.isAuthenticated,
    //     //         isInitialized: state.isInitialized
    //     //     }),
    //     // }
    // )
);