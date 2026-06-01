import Exchange, { IExchange } from '../models/Exchange.model.js';

class ExchangeRepository {
  async create(data: Partial<IExchange>): Promise<IExchange> {
    const exchange = new Exchange(data);
    return exchange.save();
  }

  async findById(id: string): Promise<IExchange | null> {
    return Exchange.findById(id);
  }

  async findByCode(code: string): Promise<IExchange | null> {
    return Exchange.findOne({ code });
  }

  async findAll(): Promise<IExchange[]> {
    return Exchange.find({}).sort({ code: 1 });
  }

  async update(id: string, data: Partial<IExchange>): Promise<IExchange | null> {
    return Exchange.findByIdAndUpdate(id, data, { new: true });
  }

  async updateStatus(code: string, isOpen: boolean): Promise<IExchange | null> {
    return Exchange.findOneAndUpdate({ code }, { isOpen }, { new: true });
  }

  async updateSegmentStatus(code: string, segmentName: string, status: string): Promise<IExchange | null> {
    return Exchange.findOneAndUpdate(
      { code, 'segments.name': segmentName },
      { 'segments.$.status': status, 'segments.$.lastUpdateTime': new Date() },
      { new: true }
    );
  }
}

export default new ExchangeRepository();
