import MarketHoliday, { IMarketHoliday } from '../models/MarketHoliday.model.js';

class MarketHolidayRepository {
  async create(data: Partial<IMarketHoliday>): Promise<IMarketHoliday> {
    const holiday = new MarketHoliday(data);
    return holiday.save();
  }

  async findById(id: string): Promise<IMarketHoliday | null> {
    return MarketHoliday.findById(id);
  }

  async findByExchange(exchange: string): Promise<IMarketHoliday[]> {
    return MarketHoliday.find({ exchange }).sort({ date: 1 });
  }

  async findByExchangeAndYear(exchange: string, year: number): Promise<IMarketHoliday[]> {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    return MarketHoliday.find({
      exchange,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });
  }

  async isHoliday(exchange: string, date: Date): Promise<boolean> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const holiday = await MarketHoliday.findOne({
      exchange,
      date: { $gte: startOfDay, $lte: endOfDay },
    });

    return !!holiday;
  }

  async findUpcomingHolidays(exchange: string, daysAhead: number = 30): Promise<IMarketHoliday[]> {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);

    return MarketHoliday.find({
      exchange,
      date: { $gte: today, $lte: futureDate },
    }).sort({ date: 1 });
  }

  async bulkCreate(holidays: Partial<IMarketHoliday>[]): Promise<IMarketHoliday[]> {
    return MarketHoliday.insertMany(holidays);
  }

  async update(id: string, data: Partial<IMarketHoliday>): Promise<IMarketHoliday | null> {
    return MarketHoliday.findByIdAndUpdate(id, data, { new: true });
  }

  async delete(id: string): Promise<void> {
    await MarketHoliday.findByIdAndDelete(id);
  }
}

export default new MarketHolidayRepository();
