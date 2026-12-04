import axios from "axios";

/**
 * Extracts the API error message from an unknown thrown value.
 * Falls back to `fallback` when no message can be determined.
 */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};
