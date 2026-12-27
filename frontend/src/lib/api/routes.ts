// Tập trung mọi endpoint, không hardcode URL rải rác.
export const API_ROUTES = {
  products: {
    list: "/api/products",
    detail: (id: number) => `/api/products/${id}`,
  },
  auth: {
    login: "/api/auth/login",
    refresh: "/api/auth/refresh",
  },
} as const;
