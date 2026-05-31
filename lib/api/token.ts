import { AUTH_TOKEN_KEY } from "@/lib/constants";

/**
 * localStorage-backed access-token store. localStorage is the single source of
 * truth for the token; the Redux auth slice mirrors it for reactive UI, and the
 * axios request interceptor reads it here on every request.
 */

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    /* ignore quota / disabled storage */
  }
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    /* ignore */
  }
}
