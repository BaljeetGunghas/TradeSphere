import { AxiosInstance, AxiosRequestConfig } from 'axios';
import { getAPIClient } from '@/lib/api';
import { handleApiError, AppError } from '@/lib/errors';

export class BaseService {
  protected client: AxiosInstance;

  constructor() {
    this.client = getAPIClient();
  }

  protected async request<T>(
    method: 'get' | 'post' | 'put' | 'patch' | 'delete',
    url: string,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      const response = await this.client[method]<T>(url, config);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  }

  protected async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('get', url, config);
  }

  protected async post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('post', url, { ...config, data });
  }

  protected async put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('put', url, { ...config, data });
  }

  protected async patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    return this.request<T>('patch', url, { ...config, data });
  }

  protected async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('delete', url, config);
  }
}
