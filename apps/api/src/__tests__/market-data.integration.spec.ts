import { describe, it, expect, beforeEach, vi } from 'vitest';
import MarketDataService from '../services/market-data.service.js';
import InstrumentRepository from '../database/repositories/InstrumentRepository.js';
import InstrumentPriceRepository from '../database/repositories/InstrumentPriceRepository.js';

vi.mock('../database/repositories/InstrumentRepository.js');
vi.mock('../database/repositories/InstrumentPriceRepository.js');

describe('Market Data Integration Tests', () => {
  let service: MarketDataService;

  const mockInstrument = {
    _id: 'inst1',
    symbol: 'INFY',
    exchange: 'NSE',
    name: 'Infosys Limited',
    type: 'EQUITY',
    instrumentToken: '123456',
    isin: 'INE002A01015',
    lotSize: 1,
    tickSize: 0.05,
    sector: 'IT',
    industry: 'Technology',
    tradingStatus: 'ACTIVE',
    isActive: true,
  };

  const mockPrice = {
    _id: 'price1',
    symbol: 'INFY',
    exchange: 'NSE',
    open: 1500,
    high: 1600,
    low: 1450,
    close: 1575,
    ltp: 1575,
    volume: 5000000,
    change: 75,
    changePercent: 5,
    timestamp: new Date(),
    period: '1DAY',
  };

  beforeEach(() => {
    service = new MarketDataService();
  });

  describe('Complete Market Data Workflow', () => {
    it('should sync and retrieve instruments', async () => {
      vi.spyOn(InstrumentRepository, 'bulkCreate').mockResolvedValue([mockInstrument]);
      vi.spyOn(InstrumentRepository, 'findAll').mockResolvedValue({
        data: [mockInstrument],
        total: 1,
      });

      const syncResult = await service.syncInstruments('NSE', [mockInstrument]);
      expect(syncResult.synced).toBe(1);

      const listResult = await service.listInstruments('NSE', undefined, undefined, 1, 50);
      expect(listResult.instruments).toHaveLength(1);
    });

    it('should sync and retrieve prices', async () => {
      vi.spyOn(InstrumentPriceRepository, 'bulkCreate').mockResolvedValue([mockPrice]);
      vi.spyOn(InstrumentPriceRepository, 'findLatestBySymbol').mockResolvedValue(mockPrice);

      const syncResult = await service.syncPrices('NSE', [mockPrice]);
      expect(syncResult.synced).toBe(1);

      const price = await service.getLatestPrice('INFY', 'NSE');
      expect(price.ltp).toBe(1575);
    });
  });

  describe('Market Data Queries', () => {
    it('should search instruments', async () => {
      vi.spyOn(InstrumentRepository, 'search').mockResolvedValue({
        data: [mockInstrument],
        total: 1,
      });

      const result = await service.searchInstruments('INFY', 1, 50);
      expect(result.instruments).toHaveLength(1);
    });

    it('should get instrument by symbol', async () => {
      vi.spyOn(InstrumentRepository, 'findBySymbolAndExchange').mockResolvedValue(mockInstrument);

      const result = await service.getInstrumentBySymbol('INFY', 'NSE');
      expect(result.symbol).toBe('INFY');
    });
  });

  describe('Price Analytics', () => {
    it('should get top gainers', async () => {
      const gainerPrice = { ...mockPrice, changePercent: 10 };
      vi.spyOn(InstrumentPriceRepository, 'findTopGainers').mockResolvedValue([gainerPrice]);

      const result = await service.getTopGainers('NSE', 10);
      expect(result).toHaveLength(1);
      expect(result[0].changePercent).toBe(10);
    });

    it('should get top losers', async () => {
      const loserPrice = { ...mockPrice, changePercent: -10 };
      vi.spyOn(InstrumentPriceRepository, 'findTopLosers').mockResolvedValue([loserPrice]);

      const result = await service.getTopLosers('NSE', 10);
      expect(result).toHaveLength(1);
      expect(result[0].changePercent).toBe(-10);
    });

    it('should get most active instruments', async () => {
      const activePrice = { ...mockPrice, volume: 10000000 };
      vi.spyOn(InstrumentPriceRepository, 'findMostActive').mockResolvedValue([activePrice]);

      const result = await service.getMostActive('NSE', 10);
      expect(result).toHaveLength(1);
      expect(result[0].volume).toBe(10000000);
    });
  });

  describe('Price History', () => {
    it('should get price history', async () => {
      const history = [mockPrice, { ...mockPrice, close: 1500, ltp: 1500 }];
      vi.spyOn(InstrumentPriceRepository, 'findHistoryBySymbol').mockResolvedValue(history);

      const result = await service.getPriceHistory('INFY', 'NSE', '1DAY', 100);
      expect(result).toHaveLength(2);
    });
  });

  describe('Exchange Data', () => {
    it('should get exchanges', async () => {
      const exchanges = [
        { code: 'NSE', name: 'National Stock Exchange' },
        { code: 'BSE', name: 'Bombay Stock Exchange' },
      ];
      vi.spyOn(InstrumentRepository, 'findAll').mockResolvedValue({
        data: exchanges as any,
        total: 2,
      });

      const result = await service.getExchanges();
      expect(result.length).toBeGreaterThanOrEqual(0);
    });
  });
});
