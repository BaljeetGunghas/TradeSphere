import MarketIndex, { IMarketIndex } from '../models/MarketIndex.model.js';

class MarketIndexRepository {
  async create(data: Partial<IMarketIndex>): Promise<IMarketIndex> {
    const index = new MarketIndex(data);
    return index.save();
  }

  async findById(id: string): Promise<IMarketIndex | null> {
    return MarketIndex.findById(id);
  }

  async findBySymbol(symbol: string): Promise<IMarketIndex | null> {
    return MarketIndex.findOne({ symbol });
  }

  async findByExchange(exchange: string): Promise<IMarketIndex[]> {
    return MarketIndex.find({ exchange }).sort({ symbol: 1 });
  }

  async findAll(): Promise<IMarketIndex[]> {
    return MarketIndex.find({}).sort({ symbol: 1 });
  }

  async update(id: string, data: Partial<IMarketIndex>): Promise<IMarketIndex | null> {
    return MarketIndex.findByIdAndUpdate(id, data, { new: true });
  }

  async updateBySymbol(symbol: string, data: Partial<IMarketIndex>): Promise<IMarketIndex | null> {
    return MarketIndex.findOneAndUpdate({ symbol }, data, { new: true });
  }

  async bulkCreate(indices: Partial<IMarketIndex>[]): Promise<IMarketIndex[]> {
    return MarketIndex.insertMany(indices);
  }

  async bulkUpdate(updates: Array<{ symbol: string; data: Partial<IMarketIndex> }>): Promise<void> {
    for (const { symbol, data } of updates) {
      await this.updateBySymbol(symbol, data);
    }
  }

  async getTopIndices(exchange: string, limit: number = 5): Promise<IMarketIndex[]> {
    return MarketIndex.find({ exchange }).sort({ changePercent: -1 }).limit(limit);
  }

  async getLosingIndices(exchange: string, limit: number = 5): Promise<IMarketIndex[]> {
    return MarketIndex.find({ exchange }).sort({ changePercent: 1 }).limit(limit);
  }
}

export default new MarketIndexRepository();
