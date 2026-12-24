import axios from "axios";

import { notifyAuthSessionInvalid, tokenStorage } from "@/lib/auth";
import type { ApiResponse } from "@/types";

type AuthTokenResponse = {
  access_token: string;
  expires_at: string;
};

let refreshPromise: Promise<AuthTokenResponse> | null = null;

function refreshAuthToken() {
  if (!refreshPromise) {
    refreshPromise = api
      .post<ApiResponse<AuthTokenResponse>>("/auth/refresh")
      .then(({ data: response }) => {
        const authToken = response.data;

        if (!authToken) {
          throw new Error("Resposta de renovação inválida.");
        }

        return authToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 5000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const session = tokenStorage.get();

  if (session && session.expiresAt.getTime() > Date.now()) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const url = originalRequest.url ?? "";

    const excludedRoutes = ["/auth/login", "/auth/refresh"];

    if (
      originalRequest._retry ||
      excludedRoutes.some((route) => url.includes(route))
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const authToken = await refreshAuthToken();

      tokenStorage.set(
        authToken.access_token,
        new Date(authToken.expires_at),
      );

      originalRequest.headers.Authorization =
        `Bearer ${authToken.access_token}`;

      return api(originalRequest);
    } catch (refreshError) {
      tokenStorage.clear();
      notifyAuthSessionInvalid();

      return Promise.reject(refreshError);
    }
  },
);

export * from "./request";
