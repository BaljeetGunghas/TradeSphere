import InstrumentPrice, { IInstrumentPrice } from '../models/InstrumentPrice.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class InstrumentPriceRepository {
  async create(data: Partial<IInstrumentPrice>): Promise<IInstrumentPrice> {
    const price = new InstrumentPrice(data);
    return price.save();
  }

  async findLatestBySymbol(symbol: string, exchange: string): Promise<IInstrumentPrice | null> {
    return InstrumentPrice.findOne({ symbol, exchange, period: '1DAY' }).sort({ timestamp: -1 });
  }

  async findHistoryBySymbol(
    symbol: string,
    exchange: string,
    period: string,
    limit: number = 100
  ): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({ symbol, exchange, period }).sort({ timestamp: -1 }).limit(limit);
  }

  async findByInstrumentToken(instrumentToken: string, limit: number = 100): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({ instrumentToken, period: '1DAY' }).sort({ timestamp: -1 }).limit(limit);
  }

  async findByDateRange(
    symbol: string,
    exchange: string,
    startDate: Date,
    endDate: Date,
    period: string = '1DAY'
  ): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({
      symbol,
      exchange,
      period,
      timestamp: { $gte: startDate, $lte: endDate },
    }).sort({ timestamp: 1 });
  }

  async findTopGainers(exchange: string, limit: number = 10): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({ exchange, period: '1DAY' })
      .sort({ changePercent: -1 })
      .limit(limit);
  }

  async findTopLosers(exchange: string, limit: number = 10): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({ exchange, period: '1DAY' })
      .sort({ changePercent: 1 })
      .limit(limit);
  }

  async findMostActive(exchange: string, limit: number = 10): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({ exchange, period: '1DAY' })
      .sort({ volume: -1 })
      .limit(limit);
  }

  async bulkCreate(prices: Partial<IInstrumentPrice>[]): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.insertMany(prices);
  }

  async upsertPrice(data: Partial<IInstrumentPrice>): Promise<IInstrumentPrice> {
    return InstrumentPrice.findOneAndUpdate(
      {
        instrumentToken: data.instrumentToken,
        period: data.period,
        timestamp: data.timestamp,
      },
      data,
      { upsert: true, new: true }
    );
  }

  async getOHLC(instrumentToken: string, period: string, limit: number = 100): Promise<IInstrumentPrice[]> {
    return InstrumentPrice.find({ instrumentToken, period }).sort({ timestamp: -1 }).limit(limit);
  }

  async deleteOldPrices(beforeDate: Date): Promise<void> {
    await InstrumentPrice.deleteMany({ timestamp: { $lt: beforeDate } });
  }
}

export default new InstrumentPriceRepository();
