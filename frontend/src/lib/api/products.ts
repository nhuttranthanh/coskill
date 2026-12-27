import api from "./client";
import { API_ROUTES } from "./routes";
import type { ProductResponse } from "./types";

export async function getProducts(): Promise<ProductResponse[]> {
  const { data } = await api.get(API_ROUTES.products.list);
  return data;
}

export async function getProduct(id: number): Promise<ProductResponse> {
  const { data } = await api.get(API_ROUTES.products.detail(id));
  return data;
}
