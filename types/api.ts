/**
 * Tipos genéricos para la API
 */

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  statusCode?: number;
}

export interface AxiosErrorType {
  response?: {
    data?: ApiErrorResponse;
  };
  message?: string;
}
