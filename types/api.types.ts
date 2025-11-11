export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  error?: string;
  meta?: ApiMeta;
}

/**
 * Metadatos de paginación estándar
 */
export interface ApiMeta {
  totalCount: number;
  pageCount: number;
  currentPage: number;
  perPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}