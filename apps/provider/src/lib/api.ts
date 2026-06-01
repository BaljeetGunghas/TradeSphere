import axios, { AxiosInstance } from 'axios';
import { useProviderAuthStore } from './store';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

let apiClient: AxiosInstance;

export function initializeAPI(): AxiosInstance {
  apiClient = axios.create({
    baseURL: `${API_URL}/api/v1`,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  apiClient.interceptors.request.use(
    (config) => {
      const token = useProviderAuthStore.getState().token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        useProviderAuthStore.getState().logout();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );

  return apiClient;
}

export function getAPIClient(): AxiosInstance {
  if (!apiClient) {
    initializeAPI();
  }
  return apiClient;
}
