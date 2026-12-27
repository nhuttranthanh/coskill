// Contract chung với Spring Boot (co-conventions § API contract).
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  status: number;
}

export interface PageParams {
  page?: number;
  size?: number;
}

export interface ProductResponse {
  id: number;
  name: string;
}

export type ProductListResponse = PageResponse<ProductResponse>;
