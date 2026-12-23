import api, {
    ACCESS_TOKEN_KEY,
    REFRESH_TOKEN_KEY,
    clearAuthStorage,
} from "@/lib/axios";
import {
    AuthResult,
    AuthTokens,
    AuthUser,
} from "@/types/auth.type";
import { ApiResponse } from "@/types/note.type";

export const saveAuthResult = (result: AuthResult | AuthTokens) => {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, result.refreshToken);
};

export const register = async (
    name: string,
    email: string,
    password: string,
): Promise<AuthResult> => {
    const response = await api.post<ApiResponse<AuthResult>>("/auth/register", {
        name,
        email,
        password,
    });
    saveAuthResult(response.data.data);
    return response.data.data;
};

export const login = async (
    email: string,
    password: string,
): Promise<AuthResult> => {
    const response = await api.post<ApiResponse<AuthResult>>("/auth/login", {
        email,
        password,
    });
    saveAuthResult(response.data.data);
    return response.data.data;
};

export const getCurrentUser = async (): Promise<AuthUser> => {
    const response = await api.get<ApiResponse<AuthUser>>("/auth/me");
    return response.data.data;
};

export const logout = async (): Promise<void> => {
    try {
        await api.post<ApiResponse<null>>("/auth/logout");
    } finally {
        clearAuthStorage();
    }
};

export const hasStoredSession = (): boolean =>
    typeof window !== "undefined" &&
    !!window.localStorage.getItem(ACCESS_TOKEN_KEY) &&
    !!window.localStorage.getItem(REFRESH_TOKEN_KEY);
