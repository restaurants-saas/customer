import axios from "axios";
import type { ApiErrorEnvelope } from "@/types/api";

/** Extract a human-friendly message from an axios/backend error. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Partial<ApiErrorEnvelope> | undefined;
    if (data?.message && typeof data.message === "string") {
      return data.message;
    }
    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the server. Is the backend running?";
    }
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  if (axios.isAxiosError(error)) return error.response?.status;
  return undefined;
}
