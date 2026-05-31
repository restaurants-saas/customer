import { apiGet, apiPost } from "@/lib/api/client";
import type { CurrentUser } from "@/types/models";
import type { LoginFormValues } from "@/features/auth/schema";

interface LoginResponse {
  accessToken: string;
}

/** POST /auth/login — returns a 15-minute access token (no refresh token). */
export function login(values: LoginFormValues) {
  return apiPost<LoginResponse>("/auth/login", values);
}

/** GET /auth/me — current authenticated restaurant user. */
export function getMe() {
  return apiGet<CurrentUser>("/auth/me");
}
