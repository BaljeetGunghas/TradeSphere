import { describe, it, expect, beforeEach, vi } from 'vitest';
import MarketDataService from '../../services/market-data.service.js';
import InstrumentRepository from '../../database/repositories/InstrumentRepository.js';
import InstrumentPriceRepository from '../../database/repositories/InstrumentPriceRepository.js';
import ExchangeRepository from '../../database/repositories/ExchangeRepository.js';

vi.mock('../../database/repositories/InstrumentRepository.js');
vi.mock('../../database/repositories/InstrumentPriceRepository.js');
vi.mock('../../database/repositories/ExchangeRepository.js');

describe('MarketDataService', () => {
  let service: MarketDataService;

  const mockInstrument = {
    _id: 'inst1',
    symbol: 'INFY',
    exchange: 'NSE',
    name: 'Infosys',
    type: 'EQUITY',
    lotSize: 1,
    tickSize: 0.05,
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
    volume: 1000000,
    change: 75,
    changePercent: 5,
    timestamp: new Date(),
  };

  beforeEach(() => {
    service = new MarketDataService();
  });

  describe('getInstrumentById', () => {
    it('should get instrument by ID', async () => {
      vi.spyOn(InstrumentRepository, 'findById').mockResolvedValue(mockInstrument);

      const result = await service.getInstrumentById('inst1');
      expect(result.symbol).toBe('INFY');
    });
  });

  describe('listInstruments', () => {
    it('should list instruments', async () => {
      vi.spyOn(InstrumentRepository, 'findAll').mockResolvedValue({
        data: [mockInstrument],
        total: 1,
      });

      const result = await service.listInstruments(undefined, undefined, undefined, 1, 50);
      expect(result.instruments).toHaveLength(1);
    });
  });

  describe('getLatestPrice', () => {
    it('should get latest price', async () => {
      vi.spyOn(InstrumentPriceRepository, 'findLatestBySymbol').mockResolvedValue(mockPrice);

      const result = await service.getLatestPrice('INFY', 'NSE');
      expect(result.ltp).toBe(1575);
    });
  });

  describe('getTopGainers', () => {
    it('should get top gainers', async () => {
      vi.spyOn(InstrumentPriceRepository, 'findTopGainers').mockResolvedValue([mockPrice]);

      const result = await service.getTopGainers('NSE', 10);
      expect(result).toHaveLength(1);
    });
  });

  describe('getTopLosers', () => {
    it('should get top losers', async () => {
      const loserPrice = { ...mockPrice, changePercent: -5 };
      vi.spyOn(InstrumentPriceRepository, 'findTopLosers').mockResolvedValue([loserPrice]);

      const result = await service.getTopLosers('NSE', 10);
      expect(result).toHaveLength(1);
    });
  });

  describe('getMostActive', () => {
    it('should get most active', async () => {
      vi.spyOn(InstrumentPriceRepository, 'findMostActive').mockResolvedValue([mockPrice]);

      const result = await service.getMostActive('NSE', 10);
      expect(result).toHaveLength(1);
    });
  });
});
