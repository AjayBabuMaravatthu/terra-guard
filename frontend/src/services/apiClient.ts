// Centralized API Client for SENTINEL-NER
// All network requests must route through this client

import { env } from '../config/env';
import { ApiResponse } from '../types';

export class ApiError extends Error {
  code: string;
  constructor(message: string, code: string = 'NETWORK_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${env.apiBaseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data: ApiResponse<T> = await response.json().catch(() => ({
      success: false,
      error: { code: 'PARSE_ERROR', message: 'Failed to parse JSON response' },
    }));

    if (!response.ok || !data.success) {
      const errorMsg = data.error?.message || `HTTP ${response.status}: Request failed`;
      const errorCode = data.error?.code || `HTTP_${response.status}`;
      throw new ApiError(errorMsg, errorCode);
    }

    return data.data as T;
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    // Network or offline error
    throw new ApiError(err.message || 'Network connection failed', 'NETWORK_OFFLINE');
  }
}

export const apiClient = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(endpoint: string, body?: any) =>
    request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};
