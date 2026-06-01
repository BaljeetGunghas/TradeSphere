import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MarketDataProviderFactory } from '../provider-factory.js';
import { UpstoxProvider } from '../providers/upstox.provider.js';
import { AngelOneProvider } from '../providers/angel-one.provider.js';
import { DhanProvider } from '../providers/dhan.provider.js';
import { ZerodhaProvider } from '../providers/zerodha.provider.js';
import { MockProvider } from '../providers/mock.provider.js';

vi.mock('../providers/upstox.provider.js');
vi.mock('../providers/angel-one.provider.js');
vi.mock('../providers/dhan.provider.js');
vi.mock('../providers/zerodha.provider.js');
vi.mock('../providers/mock.provider.js');

describe('MarketDataProviderFactory', () => {
  const mockConfig = {
    apiKey: 'test-key',
    broker: 'test-broker',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createProvider', () => {
    it('should create Upstox provider', () => {
      const provider = MarketDataProviderFactory.createProvider('upstox', mockConfig);
      expect(provider).toBeDefined();
      expect(provider).toBeInstanceOf(UpstoxProvider);
    });

    it('should create Angel One provider', () => {
      const provider = MarketDataProviderFactory.createProvider('angel-one', mockConfig);
      expect(provider).toBeDefined();
      expect(provider).toBeInstanceOf(AngelOneProvider);
    });

    it('should create Dhan provider', () => {
      const provider = MarketDataProviderFactory.createProvider('dhan', mockConfig);
      expect(provider).toBeDefined();
      expect(provider).toBeInstanceOf(DhanProvider);
    });

    it('should create Zerodha provider', () => {
      const provider = MarketDataProviderFactory.createProvider('zerodha', mockConfig);
      expect(provider).toBeDefined();
      expect(provider).toBeInstanceOf(ZerodhaProvider);
    });

    it('should create Mock provider', () => {
      const provider = MarketDataProviderFactory.createProvider('mock', mockConfig);
      expect(provider).toBeDefined();
      expect(provider).toBeInstanceOf(MockProvider);
    });

    it('should throw error for unknown provider type', () => {
      expect(() => {
        MarketDataProviderFactory.createProvider('unknown' as any, mockConfig);
      }).toThrow('Unknown provider type: unknown');
    });

    it('should cache and return same provider instance', () => {
      const provider1 = MarketDataProviderFactory.createProvider('mock', mockConfig);
      const provider2 = MarketDataProviderFactory.createProvider('mock', mockConfig);
      expect(provider1).toBe(provider2);
    });
  });

  describe('getProvider', () => {
    it('should get cached provider', () => {
      const created = MarketDataProviderFactory.createProvider('mock', mockConfig);
      const retrieved = MarketDataProviderFactory.getProvider('mock:test-broker');
      expect(retrieved).toBe(created);
    });

    it('should return undefined for non-existent provider', () => {
      const retrieved = MarketDataProviderFactory.getProvider('nonexistent:broker');
      expect(retrieved).toBeUndefined();
    });
  });

  describe('removeProvider', () => {
    it('should remove provider and disconnect', async () => {
      const provider = MarketDataProviderFactory.createProvider('mock', mockConfig);
      const disconnectSpy = vi.spyOn(provider, 'disconnect');

      MarketDataProviderFactory.removeProvider('mock:test-broker');

      expect(disconnectSpy).toHaveBeenCalled();
      expect(MarketDataProviderFactory.getProvider('mock:test-broker')).toBeUndefined();
    });
  });

  describe('disconnectAll', () => {
    it('should disconnect all providers', async () => {
      MarketDataProviderFactory.createProvider('mock', mockConfig);
      MarketDataProviderFactory.createProvider('upstox', mockConfig);

      await MarketDataProviderFactory.disconnectAll();

      const allProviders = MarketDataProviderFactory.getAllProviders();
      expect(allProviders.size).toBe(0);
    });
  });
});
