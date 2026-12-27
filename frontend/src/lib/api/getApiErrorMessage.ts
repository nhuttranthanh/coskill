import { isAxiosError } from "axios";
import type { ApiErrorResponse } from "./types";

const DEFAULT_ERROR_MESSAGE = "Không kết nối được máy chủ. Vui lòng thử lại.";

export function getApiErrorMessage(error: unknown): string {
  if (isAxiosError<Partial<ApiErrorResponse>>(error)) {
    return error.response?.data?.message || DEFAULT_ERROR_MESSAGE;
  }
  return DEFAULT_ERROR_MESSAGE;
}
