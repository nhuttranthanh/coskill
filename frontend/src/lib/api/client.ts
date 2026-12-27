import axios, { isAxiosError } from "axios";
import { useAuthStore } from "@/stores/useAuthStore";
import { API_ROUTES } from "./routes";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 15_000,
});

// Nơi duy nhất gắn header Authorization.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // 401 của chính API login là sai mật khẩu: để form hiển thị lỗi, không chuyển trang.
    const isSessionExpired =
      isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.url !== API_ROUTES.auth.login;

    if (isSessionExpired) {
      useAuthStore.getState().clearToken();
      // Tải lại cả trang để xóa luôn cache React Query của phiên cũ.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (typeof window !== "undefined") window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);

export default api;
