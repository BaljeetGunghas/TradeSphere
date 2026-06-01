import axios, { AxiosInstance, AxiosError } from 'axios';
import { useClientAuthStore } from './store';
import { sessionManager } from './session';
import { addCSRFTokenToConfig } from './csrf';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

let apiClient: AxiosInstance;
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: AxiosError) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((item) => {
    if (error) {
      item.reject(error);
    } else if (token) {
      item.resolve(token);
    }
  });

  isRefreshing = false;
  failedQueue = [];
};

export function initializeAPI(): AxiosInstance {
  apiClient = axios.create({
    baseURL: `${API_URL}/api/v1`,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
    withCredentials: true,
  });

  // Request interceptor: Add auth token and CSRF token
  apiClient.interceptors.request.use(
    async (config) => {
      const token = useClientAuthStore.getState().token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add CSRF token for mutation requests
      if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')) {
        try {
          config = await addCSRFTokenToConfig(config);
        } catch (error) {
          console.error('Failed to add CSRF token:', error);
          // Continue without CSRF token - backend will validate
        }
      }

      // Add security headers
      config.headers['X-Requested-With'] = 'XMLHttpRequest';

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor: Handle 401, 429, and errors
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as any;

      // Handle 401 Unauthorized
      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({
              resolve: (token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(apiClient(originalRequest));
              },
              reject,
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const refreshResponse = await axios.post(`${API_URL}/api/v1/auth/refresh`, {}, {
            withCredentials: true,
          });

          const { accessToken, user } = refreshResponse.data;
          const { setToken, setUser } = useClientAuthStore.getState();

          setToken(accessToken);
          setUser(user);

          // Update session metadata from response
          if (refreshResponse.data.expiresIn) {
            sessionManager.setTokenMetadata(refreshResponse.data.expiresIn, refreshResponse.data.refreshToken);
          }

          apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;

          processQueue(null, accessToken);
          return apiClient(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError as AxiosError);

          const { logout } = useClientAuthStore.getState();
          logout();
          sessionManager.clearSession();

          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }

          return Promise.reject(refreshError);
        }
      }

      // Handle 429 Too Many Requests
      if (error.response?.status === 429) {
        const retryAfter = error.response.headers['retry-after'];
        const delay = retryAfter ? parseInt(retryAfter) * 1000 : 1000;

        console.warn(`Rate limited. Retrying after ${delay}ms`);

        await new Promise((resolve) => setTimeout(resolve, delay));
        return apiClient(originalRequest);
      }

      // Log errors for debugging
      if (error.response) {
        console.error(`API Error [${error.response.status}]:`, error.response.data);
      } else if (error.request) {
        console.error('API Error: No response from server', error.request);
      } else {
        console.error('API Error:', error.message);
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
