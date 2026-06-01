import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TradeSphereClient, ClientConfig } from './client';

describe('TradeSphereClient', () => {
  let client: TradeSphereClient;
  const config: ClientConfig = {
    baseURL: 'http://localhost:3000',
    token: 'test-token',
  };

  beforeEach(() => {
    client = new TradeSphereClient(config);
  });

  it('should create a client instance', () => {
    expect(client).toBeDefined();
    expect(client.getAxiosInstance()).toBeDefined();
  });

  it('should set token', () => {
    const newToken = 'new-token';
    client.setToken(newToken);
    const headers = client.getAxiosInstance().defaults.headers;
    expect(headers.common['Authorization']).toBe(`Bearer ${newToken}`);
  });

  it('should initialize axios instance with config', () => {
    const axiosInstance = client.getAxiosInstance();
    expect(axiosInstance.defaults.baseURL).toBe('http://localhost:3000/api/v1');
    expect(axiosInstance.defaults.timeout).toBe(30000);
  });

  it('should use custom api prefix', () => {
    const customClient = new TradeSphereClient({
      baseURL: 'http://localhost:3000',
      apiPrefix: '/api/v2',
    });
    const axiosInstance = customClient.getAxiosInstance();
    expect(axiosInstance.defaults.baseURL).toBe('http://localhost:3000/api/v2');
  });

  it('should use custom timeout', () => {
    const customClient = new TradeSphereClient({
      baseURL: 'http://localhost:3000',
      timeout: 60000,
    });
    const axiosInstance = customClient.getAxiosInstance();
    expect(axiosInstance.defaults.timeout).toBe(60000);
  });

  it('should have initial socket as null', () => {
    expect(client.getSocket()).toBeNull();
  });

  it('should disconnect socket', () => {
    client.disconnectSocket();
    expect(client.getSocket()).toBeNull();
  });
});
