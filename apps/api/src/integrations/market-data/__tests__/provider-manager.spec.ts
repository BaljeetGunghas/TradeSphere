import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { MarketDataProviderManager } from '../provider-manager.js';
import { MockProvider } from '../providers/mock.provider.js';

describe('MarketDataProviderManager', () => {
  let manager: MarketDataProviderManager;
  let mockProvider: MockProvider;

  const mockConfig = {
    apiKey: 'test-key',
    broker: 'mock-broker',
  };

  const mockQuote = {
    symbol: 'INFY',
    exchange: 'NSE' as const,
    ltp: 1500,
    open: 1450,
    high: 1550,
    low: 1400,
    close: 1500,
    volume: 1000000,
    bid: 1499,
    bidSize: 1000,
    ask: 1501,
    askSize: 1000,
    change: 50,
    changePercent: 3.33,
    timestamp: new Date(),
  };

  beforeEach(() => {
    manager = new MarketDataProviderManager();
    mockProvider = new MockProvider(mockConfig);
  });

  afterEach(async () => {
    await manager.disconnectAll();
  });

  describe('connectProvider', () => {
    it('should connect provider successfully', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      const status = manager.getProviderStatus('mock-1');
      expect(status).toBeDefined();
      expect(status?.active).toBe(true);
    });

    it('should throw error for duplicate provider', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await expect(manager.connectProvider('mock-1', 'mock', mockConfig)).rejects.toThrow('already connected');
    });

    it('should emit provider-connected event', async () => {
      const handler = vi.fn();
      manager.on('provider-connected', handler);

      await manager.connectProvider('mock-1', 'mock', mockConfig);

      expect(handler).toHaveBeenCalledWith({ providerId: 'mock-1' });
    });
  });

  describe('disconnectProvider', () => {
    it('should disconnect provider', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.disconnectProvider('mock-1');

      const status = manager.getProviderStatus('mock-1');
      expect(status).toBeNull();
    });

    it('should throw error for non-existent provider', async () => {
      await expect(manager.disconnectProvider('non-existent')).rejects.toThrow('not found');
    });

    it('should emit provider-disconnected event', async () => {
      const handler = vi.fn();
      manager.on('provider-disconnected', handler);

      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.disconnectProvider('mock-1');

      expect(handler).toHaveBeenCalledWith({ providerId: 'mock-1' });
    });
  });

  describe('subscribeToSymbols', () => {
    it('should subscribe to symbols', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.subscribeToSymbols('mock-1', ['INFY', 'RELIANCE']);

      const status = manager.getProviderStatus('mock-1');
      expect(status?.subscriptions).toContain('INFY');
      expect(status?.subscriptions).toContain('RELIANCE');
    });

    it('should throw error for non-existent provider', async () => {
      await expect(manager.subscribeToSymbols('non-existent', ['INFY'])).rejects.toThrow('not found');
    });

    it('should call callback on quote update', async () => {
      const callback = vi.fn();
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.subscribeToSymbols('mock-1', ['INFY'], undefined, callback);

      // Wait for mock updates
      await new Promise(resolve => setTimeout(resolve, 1500));

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('unsubscribeFromSymbols', () => {
    it('should unsubscribe from symbols', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.subscribeToSymbols('mock-1', ['INFY', 'RELIANCE']);
      await manager.unsubscribeFromSymbols('mock-1', ['INFY']);

      const status = manager.getProviderStatus('mock-1');
      expect(status?.subscriptions).not.toContain('INFY');
      expect(status?.subscriptions).toContain('RELIANCE');
    });
  });

  describe('getQuote', () => {
    it('should get quote from provider', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      const quote = await manager.getQuote('mock-1', 'INFY');

      expect(quote).toBeDefined();
      expect(quote.symbol).toBe('INFY');
      expect(quote.ltp).toBeGreaterThan(0);
    });

    it('should throw error for non-existent provider', async () => {
      await expect(manager.getQuote('non-existent', 'INFY')).rejects.toThrow('not found');
    });
  });

  describe('getHistory', () => {
    it('should get history from provider', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-05');

      const history = await manager.getHistory('mock-1', 'INFY', startDate, endDate, '1DAY');

      expect(history).toBeDefined();
      expect(history.symbol).toBe('INFY');
      expect(history.candles.length).toBeGreaterThan(0);
    });
  });

  describe('getProviderStatus', () => {
    it('should get provider status', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      const status = manager.getProviderStatus('mock-1');

      expect(status).toBeDefined();
      expect(status.providerId).toBe('mock-1');
      expect(status.type).toBe('mock');
      expect(status.active).toBe(true);
      expect(status.metrics).toBeDefined();
    });

    it('should return null for non-existent provider', () => {
      const status = manager.getProviderStatus('non-existent');
      expect(status).toBeNull();
    });
  });

  describe('getAllProviderStatuses', () => {
    it('should get all provider statuses', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.connectProvider('mock-2', 'mock', { ...mockConfig, broker: 'mock-broker-2' });

      const statuses = manager.getAllProviderStatuses();

      expect(statuses).toHaveLength(2);
      expect(statuses[0].providerId).toBe('mock-1');
      expect(statuses[1].providerId).toBe('mock-2');
    });
  });

  describe('disconnectAll', () => {
    it('should disconnect all providers', async () => {
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      await manager.connectProvider('mock-2', 'mock', { ...mockConfig, broker: 'mock-broker-2' });

      await manager.disconnectAll();

      const statuses = manager.getAllProviderStatuses();
      expect(statuses).toHaveLength(0);
    });
  });

  describe('event handling', () => {
    it('should handle custom events', async () => {
      const handler = vi.fn();
      manager.on('custom-event', handler);

      // Trigger event through provider
      await manager.connectProvider('mock-1', 'mock', mockConfig);
      // (In real scenario, provider would emit events)

      manager.off('custom-event', handler);
    });
  });
});
