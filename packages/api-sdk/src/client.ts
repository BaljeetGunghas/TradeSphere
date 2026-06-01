import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { io, Socket } from 'socket.io-client';

export interface ClientConfig {
  baseURL: string;
  apiPrefix?: string;
  timeout?: number;
  token?: string;
  socketPath?: string;
}

export class TradeSphereClient {
  private axiosInstance: AxiosInstance;
  private socket: Socket | null = null;
  private config: Required<ClientConfig>;

  constructor(config: ClientConfig) {
    this.config = {
      apiPrefix: '/api/v1',
      timeout: 30000,
      socketPath: '/socket.io',
      ...config,
    };

    this.axiosInstance = axios.create({
      baseURL: this.config.baseURL + this.config.apiPrefix,
      timeout: this.config.timeout,
      headers: this.getHeaders(),
    });

    this.setupInterceptors();
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.config.token) {
      headers['Authorization'] = `Bearer ${this.config.token}`;
    }

    return headers;
  }

  private setupInterceptors(): void {
    this.axiosInstance.interceptors.request.use(
      (config) => {
        if (this.config.token && !config.headers.Authorization) {
          config.headers.Authorization = `Bearer ${this.config.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.onUnauthorized();
        }
        return Promise.reject(error);
      }
    );
  }

  public setToken(token: string): void {
    this.config.token = token;
    this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  public getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }

  public connectSocket(): Promise<Socket> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = io(this.config.baseURL, {
          path: this.config.socketPath,
          auth: this.config.token
            ? {
                token: this.config.token,
              }
            : undefined,
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 5,
        });

        this.socket.on('connect', () => {
          resolve(this.socket!);
        });

        this.socket.on('connect_error', (error) => {
          reject(error);
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public disconnectSocket(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  protected onUnauthorized(): void {
    this.disconnectSocket();
  }

  public async request<T = any>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.request<T>(config);
    return response.data;
  }

  public async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'GET', url });
  }

  public async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'POST', url, data });
  }

  public async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PUT', url, data });
  }

  public async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'PATCH', url, data });
  }

  public async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>({ ...config, method: 'DELETE', url });
  }
}
