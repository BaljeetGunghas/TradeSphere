import MarketSession, { IMarketSession } from '../models/MarketSession.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class MarketSessionRepository {
  async create(data: Partial<IMarketSession>): Promise<IMarketSession> {
    const session = new MarketSession(data);
    return session.save();
  }

  async findById(id: string): Promise<IMarketSession | null> {
    return MarketSession.findById(id);
  }

  async findByExchangeAndDate(exchange: string, date: Date): Promise<IMarketSession | null> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return MarketSession.findOne({
      exchange,
      date: { $gte: startOfDay, $lte: endOfDay },
    });
  }

  async findByExchange(exchange: string, page: number = 1, limit: number = 30): PromiseLike<RepositoryResponse<IMarketSession>> {
    const skip = (page - 1) * limit;
    const [sessions, total] = await Promise.all([
      MarketSession.find({ exchange }).skip(skip).limit(limit).sort({ date: -1 }),
      MarketSession.countDocuments({ exchange }),
    ]);
    return { data: sessions, total };
  }

  async findByDateRange(exchange: string, startDate: Date, endDate: Date): Promise<IMarketSession[]> {
    return MarketSession.find({
      exchange,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: -1 });
  }

  async update(id: string, data: Partial<IMarketSession>): Promise<IMarketSession | null> {
    return MarketSession.findByIdAndUpdate(id, data, { new: true });
  }

  async findLatestSession(exchange: string): Promise<IMarketSession | null> {
    return MarketSession.findOne({ exchange }).sort({ date: -1 });
  }

  async getCurrentSession(exchange: string): Promise<IMarketSession | null> {
    return MarketSession.findOne({ exchange, status: 'OPEN' });
  }
}

export default new MarketSessionRepository();
