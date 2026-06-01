import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { MockProvider } from '../providers/mock.provider.js';

describe('MockProvider', () => {
  let provider: MockProvider;

  const mockConfig = {
    apiKey: 'test-key',
    broker: 'mock-broker',
  };

  beforeEach(() => {
    provider = new MockProvider(mockConfig);
  });

  afterEach(async () => {
    if (provider.isConnected()) {
      await provider.disconnect();
    }
  });

  describe('connect', () => {
    it('should connect successfully', async () => {
      const connectedHandler = vi.fn();
      provider.on('connected', connectedHandler);

      await provider.connect();

      expect(provider.isConnected()).toBe(true);
      expect(connectedHandler).toHaveBeenCalled();
    });
  });

  describe('disconnect', () => {
    it('should disconnect successfully', async () => {
      const disconnectedHandler = vi.fn();
      provider.on('disconnected', disconnectedHandler);

      await provider.connect();
      await provider.disconnect();

      expect(provider.isConnected()).toBe(false);
      expect(disconnectedHandler).toHaveBeenCalled();
    });
  });

  describe('subscribe', () => {
    it('should subscribe to symbols', async () => {
      await provider.connect();
      await provider.subscribe({ symbols: ['INFY', 'RELIANCE'] });

      const metrics = provider.getMetrics();
      expect(metrics.subscribedSymbols).toBe(2);
    });

    it('should throw error if not connected', async () => {
      await expect(provider.subscribe({ symbols: ['INFY'] })).rejects.toThrow('Not connected');
    });

    it('should emit quotes for subscribed symbols', async () => {
      const quoteHandler = vi.fn();
      provider.on('quote', quoteHandler);

      await provider.connect();
      await provider.subscribe({ symbols: ['INFY'] });

      // Wait for mock updates
      await new Promise(resolve => setTimeout(resolve, 1500));

      expect(quoteHandler).toHaveBeenCalled();
      const quote = quoteHandler.mock.calls[0][0];
      expect(quote.symbol).toBe('INFY');
    });
  });

  describe('unsubscribe', () => {
    it('should unsubscribe from symbols', async () => {
      await provider.connect();
      await provider.subscribe({ symbols: ['INFY', 'RELIANCE'] });
      await provider.unsubscribe(['INFY']);

      const metrics = provider.getMetrics();
      expect(metrics.subscribedSymbols).toBe(1);
    });

    it('should throw error if not connected', async () => {
      await expect(provider.unsubscribe(['INFY'])).rejects.toThrow('Not connected');
    });
  });

  describe('getQuote', () => {
    it('should get mock quote', async () => {
      await provider.connect();
      const quote = await provider.getQuote('INFY');

      expect(quote).toBeDefined();
      expect(quote.symbol).toBe('INFY');
      expect(quote.ltp).toBeGreaterThan(0);
      expect(quote.open).toBeGreaterThan(0);
      expect(quote.high).toBeGreaterThan(quote.low);
    });

    it('should generate different prices on each call', async () => {
      await provider.connect();

      const quote1 = await provider.getQuote('INFY');
      const quote2 = await provider.getQuote('INFY');

      // LTP should be different due to randomness
      expect(quote1.ltp).not.toBe(quote2.ltp);
    });
  });

  describe('getHistory', () => {
    it('should get historical data', async () => {
      await provider.connect();
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-05');

      const history = await provider.getHistory('INFY', startDate, endDate, '1DAY');

      expect(history).toBeDefined();
      expect(history.symbol).toBe('INFY');
      expect(history.exchange).toBe('NSE');
      expect(history.candles.length).toBe(4);
      expect(history.candles[0].timestamp).toEqual(startDate);
    });

    it('should support different intervals', async () => {
      await provider.connect();
      const startDate = new Date('2024-01-01T09:00:00');
      const endDate = new Date('2024-01-01T10:00:00');

      const history = await provider.getHistory('INFY', startDate, endDate, '1MIN');

      expect(history.candles.length).toBeGreaterThan(0);
      expect(history.candles[0].close).toBeGreaterThan(0);
    });

    it('should have valid OHLC data', async () => {
      await provider.connect();
      const startDate = new Date('2024-01-01');
      const endDate = new Date('2024-01-02');

      const history = await provider.getHistory('INFY', startDate, endDate, '1DAY');
      const candle = history.candles[0];

      expect(candle.high).toBeGreaterThanOrEqual(candle.open);
      expect(candle.high).toBeGreaterThanOrEqual(candle.close);
      expect(candle.high).toBeGreaterThanOrEqual(candle.low);
      expect(candle.low).toBeLessThanOrEqual(candle.open);
      expect(candle.low).toBeLessThanOrEqual(candle.close);
    });
  });

  describe('getMetrics', () => {
    it('should return metrics', async () => {
      await provider.connect();
      await provider.subscribe({ symbols: ['INFY', 'RELIANCE'] });

      const metrics = provider.getMetrics();

      expect(metrics).toBeDefined();
      expect(metrics.connected).toBe(true);
      expect(metrics.subscribedSymbols).toBe(2);
      expect(metrics.messagesReceived).toBeGreaterThanOrEqual(0);
      expect(metrics.connectionUptime).toBeGreaterThan(0);
    });
  });

  describe('isConnected', () => {
    it('should return connection status', async () => {
      expect(provider.isConnected()).toBe(false);

      await provider.connect();
      expect(provider.isConnected()).toBe(true);

      await provider.disconnect();
      expect(provider.isConnected()).toBe(false);
    });
  });
});
