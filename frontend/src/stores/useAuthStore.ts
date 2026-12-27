import { create } from "zustand";

// Access token chỉ giữ trong bộ nhớ, không persist (xem co-conventions § Auth token).
interface AuthState {
  token: string | null;
  setToken: (token: string) => void;
  clearToken: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  setToken: (token) => set({ token }),
  clearToken: () => set({ token: null }),
}));
