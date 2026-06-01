import InstrumentRepository from '../database/repositories/InstrumentRepository.js';
import InstrumentPriceRepository from '../database/repositories/InstrumentPriceRepository.js';
import ExchangeRepository from '../database/repositories/ExchangeRepository.js';
import MarketSessionRepository from '../database/repositories/MarketSessionRepository.js';
import MarketHolidayRepository from '../database/repositories/MarketHolidayRepository.js';
import MarketIndexRepository from '../database/repositories/MarketIndexRepository.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('MarketDataService');

class MarketDataService {
  private instrumentRepository: any;
  private priceRepository: any;
  private exchangeRepository: any;
  private sessionRepository: any;
  private holidayRepository: any;
  private indexRepository: any;

  constructor() {
    this.instrumentRepository = InstrumentRepository;
    this.priceRepository = InstrumentPriceRepository;
    this.exchangeRepository = ExchangeRepository;
    this.sessionRepository = MarketSessionRepository;
    this.holidayRepository = MarketHolidayRepository;
    this.indexRepository = MarketIndexRepository;
  }

  async getInstrumentById(id: string) {
    const instrument = await this.instrumentRepository.findById(id);
    if (!instrument) throw new AppError('INSTRUMENT_NOT_FOUND', 'Instrument not found', 404);
    return instrument;
  }

  async getInstrumentBySymbol(symbol: string, exchange: string) {
    const instrument = await this.instrumentRepository.findBySymbolAndExchange(symbol, exchange);
    if (!instrument) throw new AppError('INSTRUMENT_NOT_FOUND', 'Instrument not found', 404);
    return instrument;
  }

  async listInstruments(exchange?: string, type?: string, sector?: string, page: number = 1, limit: number = 50) {
    let result;

    if (exchange) {
      result = await this.instrumentRepository.findByExchange(exchange, page, limit);
    } else if (type) {
      result = await this.instrumentRepository.findByType(type, page, limit);
    } else if (sector) {
      result = await this.instrumentRepository.findBySector(sector, page, limit);
    } else {
      result = await this.instrumentRepository.findAll(page, limit);
    }

    const totalPages = Math.ceil(result.total / limit);
    return {
      instruments: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async searchInstruments(query: string, page: number = 1, limit: number = 50) {
    const result = await this.instrumentRepository.search(query, page, limit);
    const totalPages = Math.ceil(result.total / limit);

    return {
      instruments: result.data,
      total: result.total,
      page,
      limit,
      totalPages,
    };
  }

  async getLatestPrice(symbol: string, exchange: string) {
    const price = await this.priceRepository.findLatestBySymbol(symbol, exchange);
    if (!price) throw new AppError('PRICE_NOT_FOUND', 'Price data not found', 404);
    return price;
  }

  async getPriceHistory(symbol: string, exchange: string, period: string = '1DAY', limit: number = 100) {
    return this.priceRepository.findHistoryBySymbol(symbol, exchange, period, limit);
  }

  async getTopGainers(exchange: string, limit: number = 10) {
    return this.priceRepository.findTopGainers(exchange, limit);
  }

  async getTopLosers(exchange: string, limit: number = 10) {
    return this.priceRepository.findTopLosers(exchange, limit);
  }

  async getMostActive(exchange: string, limit: number = 10) {
    return this.priceRepository.findMostActive(exchange, limit);
  }

  async getMarketStatus(exchange: string) {
    const exchangeData = await this.exchangeRepository.findByCode(exchange);
    if (!exchangeData) throw new AppError('EXCHANGE_NOT_FOUND', 'Exchange not found', 404);

    const currentSession = await this.sessionRepository.getCurrentSession(exchange);
    const isHoliday = await this.holidayRepository.isHoliday(exchange, new Date());

    return {
      exchange: exchangeData.code,
      isOpen: exchangeData.isOpen,
      status: currentSession?.status || 'CLOSED',
      isHoliday,
      marketStartTime: exchangeData.marketStartTime,
      marketEndTime: exchangeData.marketEndTime,
      timezone: exchangeData.timezone,
      segments: exchangeData.segments,
    };
  }

  async getMarketHolidays(exchange: string, year?: number) {
    if (year) {
      return this.holidayRepository.findByExchangeAndYear(exchange, year);
    }
    return this.holidayRepository.findByExchange(exchange);
  }

  async getUpcomingHolidays(exchange: string, daysAhead: number = 30) {
    return this.holidayRepository.findUpcomingHolidays(exchange, daysAhead);
  }

  async getIndices(exchange: string) {
    return this.indexRepository.findByExchange(exchange);
  }

  async getIndexBySymbol(symbol: string) {
    const index = await this.indexRepository.findBySymbol(symbol);
    if (!index) throw new AppError('INDEX_NOT_FOUND', 'Index not found', 404);
    return index;
  }

  async syncInstruments(exchange: string, instruments: any[]) {
    const bulkData = instruments.map((inst) => ({
      symbol: inst.symbol,
      exchange,
      instrumentToken: inst.instrumentToken,
      isin: inst.isin,
      type: inst.type,
      name: inst.name,
      lotSize: inst.lotSize,
      tickSize: inst.tickSize,
      sector: inst.sector,
      industry: inst.industry,
      expiryDate: inst.expiryDate,
      strikePrice: inst.strikePrice,
      optionType: inst.optionType,
      underlyingSymbol: inst.underlyingSymbol,
      tradingStatus: 'ACTIVE',
      isActive: true,
      syncedAt: new Date(),
    }));

    await this.instrumentRepository.bulkCreate(bulkData);
    logger.info(`Synced ${instruments.length} instruments for ${exchange}`);

    return { synced: instruments.length };
  }

  async syncPrices(exchange: string, prices: any[]) {
    const bulkData = prices.map((p) => ({
      instrumentToken: p.instrumentToken,
      symbol: p.symbol,
      exchange,
      open: p.open,
      high: p.high,
      low: p.low,
      close: p.close,
      ltp: p.ltp,
      volume: p.volume,
      oi: p.oi,
      change: p.change,
      changePercent: p.changePercent,
      bid: p.bid,
      bidSize: p.bidSize,
      ask: p.ask,
      askSize: p.askSize,
      timestamp: new Date(p.timestamp),
      period: '1DAY',
    }));

    await this.priceRepository.bulkCreate(bulkData);
    logger.info(`Synced ${prices.length} prices for ${exchange}`);

    return { synced: prices.length };
  }

  async updateIndices(exchange: string, indices: any[]) {
    for (const idx of indices) {
      await this.indexRepository.updateBySymbol(idx.symbol, {
        open: idx.open,
        high: idx.high,
        low: idx.low,
        close: idx.close,
        ltp: idx.ltp,
        change: idx.change,
        changePercent: idx.changePercent,
        volume: idx.volume,
        timestamp: new Date(),
        lastUpdateTime: new Date(),
      });
    }

    logger.info(`Updated ${indices.length} indices for ${exchange}`);
    return { updated: indices.length };
  }

  async getExchanges() {
    return this.exchangeRepository.findAll();
  }

  async getInstrumentStatistics() {
    return this.instrumentRepository.getStatistics();
  }

  async getExpiringInstruments(daysFrom: number = 0, daysTo: number = 7) {
    return this.instrumentRepository.findExpiring(daysFrom, daysTo);
  }

  async getUnderlyingOptions(underlyingSymbol: string) {
    return this.instrumentRepository.findByUnderlyingSymbol(underlyingSymbol);
  }
}

export default MarketDataService;
