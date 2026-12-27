import api from "./client";
import { API_ROUTES } from "./routes";
import type { PageParams, ProductListResponse, ProductResponse } from "./types";

export async function getProducts(params?: PageParams): Promise<ProductListResponse> {
  const { data } = await api.get<ProductListResponse>(API_ROUTES.products.list, { params });
  return data;
}

export async function getProduct(id: number): Promise<ProductResponse> {
  const { data } = await api.get<ProductResponse>(API_ROUTES.products.detail(id));
  return data;
}
