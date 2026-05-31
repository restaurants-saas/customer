import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import { env } from "@/lib/env";
import { clearToken, getToken } from "@/lib/api/token";

/**
 * Pre-configured axios instance pointed at the NestJS backend.
 *
 * - Request interceptor attaches the Bearer token from localStorage.
 * - Response interceptor handles 401s (expired 15-min JWT, no refresh token):
 *   it clears the token and redirects to /login.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiUrl,
  headers: { Accept: "application/json" },
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const config = axios.isAxiosError(error) ? error.config : undefined;
    const url = config?.url ?? "";

    // On auth failure, drop the stale token and bounce to login — but never for
    // the login call itself (that 401 means "bad credentials", handled in-form),
    // and never for public endpoints.
    const isAuthAttempt = url.includes("/auth/login");
    const isPublic = url.startsWith("/public") || url.includes("/public/");

    if (status === 401 && !isAuthAttempt && !isPublic && typeof window !== "undefined") {
      clearToken();
      const here = window.location.pathname;
      if (!here.startsWith("/login")) {
        const next = encodeURIComponent(here + window.location.search);
        window.location.assign(`/login?next=${next}`);
      }
    }
    return Promise.reject(error);
  },
);

/**
 * Normalise a backend response body into its payload.
 * Handles both the `@Serialize()` envelope (`{ success, data, ... }`) and raw
 * payloads (e.g. /restaurants returns the bare object).
 */
export function unwrap<T>(body: unknown): T {
  if (
    body !== null &&
    typeof body === "object" &&
    "success" in body &&
    "data" in body
  ) {
    return (body as { data: T }).data;
  }
  return body as T;
}

/** GET helper returning the unwrapped payload. */
export async function apiGet<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.get(url, config);
  return unwrap<T>(res.data);
}

export async function apiPost<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.post(url, data, config);
  return unwrap<T>(res.data);
}

export async function apiPatch<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.patch(url, data, config);
  return unwrap<T>(res.data);
}

export async function apiDelete<T>(
  url: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const res = await apiClient.delete(url, config);
  return unwrap<T>(res.data);
}
