import Instrument, { IInstrument } from '../models/Instrument.model.js';
import { PaginationParams, RepositoryResponse } from '@repo/types';

class InstrumentRepository {
  async create(data: Partial<IInstrument>): Promise<IInstrument> {
    const instrument = new Instrument(data);
    return instrument.save();
  }

  async findById(id: string): Promise<IInstrument | null> {
    return Instrument.findById(id);
  }

  async findBySymbolAndExchange(symbol: string, exchange: string): Promise<IInstrument | null> {
    return Instrument.findOne({ symbol, exchange });
  }

  async findByInstrumentToken(token: string): Promise<IInstrument | null> {
    return Instrument.findOne({ instrumentToken: token });
  }

  async findByExchange(exchange: string, page: number = 1, limit: number = 50): PromiseLike<RepositoryResponse<IInstrument>> {
    const skip = (page - 1) * limit;
    const [instruments, total] = await Promise.all([
      Instrument.find({ exchange, isActive: true }).skip(skip).limit(limit).sort({ symbol: 1 }),
      Instrument.countDocuments({ exchange, isActive: true }),
    ]);
    return { data: instruments, total };
  }

  async findByType(type: string, page: number = 1, limit: number = 50): PromiseLike<RepositoryResponse<IInstrument>> {
    const skip = (page - 1) * limit;
    const [instruments, total] = await Promise.all([
      Instrument.find({ type, isActive: true }).skip(skip).limit(limit).sort({ symbol: 1 }),
      Instrument.countDocuments({ type, isActive: true }),
    ]);
    return { data: instruments, total };
  }

  async findBySector(sector: string, page: number = 1, limit: number = 50): PromiseLike<RepositoryResponse<IInstrument>> {
    const skip = (page - 1) * limit;
    const [instruments, total] = await Promise.all([
      Instrument.find({ sector, isActive: true }).skip(skip).limit(limit).sort({ symbol: 1 }),
      Instrument.countDocuments({ sector, isActive: true }),
    ]);
    return { data: instruments, total };
  }

  async search(query: string, page: number = 1, limit: number = 50): PromiseLike<RepositoryResponse<IInstrument>> {
    const skip = (page - 1) * limit;
    const regex = new RegExp(query, 'i');
    const [instruments, total] = await Promise.all([
      Instrument.find(
        { $or: [{ symbol: regex }, { name: regex }, { isin: regex }], isActive: true },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      Instrument.countDocuments({ $or: [{ symbol: regex }, { name: regex }, { isin: regex }], isActive: true }),
    ]);
    return { data: instruments, total };
  }

  async findAll(page: number = 1, limit: number = 50): PromiseLike<RepositoryResponse<IInstrument>> {
    const skip = (page - 1) * limit;
    const [instruments, total] = await Promise.all([
      Instrument.find({ isActive: true }).skip(skip).limit(limit).sort({ symbol: 1 }),
      Instrument.countDocuments({ isActive: true }),
    ]);
    return { data: instruments, total };
  }

  async update(id: string, data: Partial<IInstrument>): Promise<IInstrument | null> {
    return Instrument.findByIdAndUpdate(id, { ...data, syncedAt: new Date() }, { new: true });
  }

  async bulkCreate(instruments: Partial<IInstrument>[]): Promise<IInstrument[]> {
    return Instrument.insertMany(instruments);
  }

  async bulkUpdate(instruments: Array<{ _id: string; data: Partial<IInstrument> }>): Promise<void> {
    for (const { _id, data } of instruments) {
      await this.update(_id, data);
    }
  }

  async updateLastPrice(instrumentToken: string, lastPrice: number): Promise<IInstrument | null> {
    return Instrument.findOneAndUpdate({ instrumentToken }, { lastPrice }, { new: true });
  }

  async getStatistics(): Promise<any> {
    const stats = await Instrument.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          byExchange: {
            $push: {
              exchange: '$exchange',
              count: 1,
            },
          },
          byType: {
            $push: {
              type: '$type',
              count: 1,
            },
          },
        },
      },
    ]);
    return stats[0] || {};
  }

  async findExpiring(daysFrom: number = 0, daysTo: number = 7): Promise<IInstrument[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + daysFrom);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + daysTo);

    return Instrument.find({
      expiryDate: { $gte: startDate, $lte: endDate },
      isActive: true,
      type: { $in: ['OPTION', 'FUTURE'] },
    });
  }

  async findByUnderlyingSymbol(underlyingSymbol: string): Promise<IInstrument[]> {
    return Instrument.find({ underlyingSymbol, isActive: true, type: { $in: ['OPTION', 'FUTURE'] } });
  }
}

export default new InstrumentRepository();
