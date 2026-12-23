import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

export const ACCESS_TOKEN_KEY = "accessToken";
export const REFRESH_TOKEN_KEY = "refreshToken";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

const configuredBaseURL = process.env.NEXT_PUBLIC_API_URL?.trim();

if (process.env.NODE_ENV === "production" && !configuredBaseURL) {
    throw new Error("NEXT_PUBLIC_API_URL must be configured for production");
}

const baseURL = (
    configuredBaseURL || "http://localhost:5002/api"
).replace(/\/+$/, "");
const parsedBaseURL = new URL(baseURL);

if (!["http:", "https:"].includes(parsedBaseURL.protocol)) {
    throw new Error("NEXT_PUBLIC_API_URL must use HTTP or HTTPS");
}

if (
    parsedBaseURL.username ||
    parsedBaseURL.password ||
    parsedBaseURL.search ||
    parsedBaseURL.hash
) {
    throw new Error(
        "NEXT_PUBLIC_API_URL must not contain credentials, query parameters, or a fragment",
    );
}

if (
    process.env.NODE_ENV === "production" &&
    parsedBaseURL.protocol !== "https:"
) {
    throw new Error("NEXT_PUBLIC_API_URL must use HTTPS in production");
}

let refreshPromise: Promise<string> | null = null;

const getStoredToken = (key: string): string | null => {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
};

export const clearAuthStorage = () => {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
};

const api = axios.create({
    baseURL,

    timeout: 15000,

    headers: {
        "Content-Type": "application/json",
    },
});

// Request Interceptor
api.interceptors.request.use(
    (config) => {
        const accessToken = getStoredToken(ACCESS_TOKEN_KEY);

        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// Response Interceptor
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error: AxiosError) => {
        const originalRequest = error.config as
            | RetryableRequestConfig
            | undefined;

        if (
            error.response?.status !== 401 ||
            !originalRequest ||
            originalRequest._retry ||
            originalRequest.url?.includes("/auth/login") ||
            originalRequest.url?.includes("/auth/register") ||
            originalRequest.url?.includes("/auth/refresh")
        ) {
            return Promise.reject(error);
        }

        const refreshToken = getStoredToken(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
            clearAuthStorage();
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            refreshPromise ??= axios
                .post(`${baseURL}/auth/refresh`, { refreshToken })
                .then((response) => {
                    const data = response.data.data;
                    window.localStorage.setItem(
                        ACCESS_TOKEN_KEY,
                        data.accessToken,
                    );
                    window.localStorage.setItem(
                        REFRESH_TOKEN_KEY,
                        data.refreshToken,
                    );
                    return data.accessToken;
                })
                .finally(() => {
                    refreshPromise = null;
                });

            const accessToken = await refreshPromise;
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            clearAuthStorage();
            window.dispatchEvent(new Event("auth:logout"));
            return Promise.reject(refreshError);
        }
    },
);

export default api;
