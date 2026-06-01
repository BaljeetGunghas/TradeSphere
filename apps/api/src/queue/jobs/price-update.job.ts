import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import InstrumentPriceRepository from '../../database/repositories/InstrumentPriceRepository.js';

const logger = createLogger('PriceUpdateJob');

export interface PriceUpdateData {
  symbol: string;
  exchange: string;
  price: number;
  high: number;
  low: number;
  open: number;
  volume: number;
  timestamp: Date;
  tenantId: string;
}

export async function priceUpdateProcessor(job: Job<PriceUpdateData>): Promise<any> {
  try {
    const { symbol, exchange, price, high, low, open: openPrice, volume, timestamp, tenantId } = job.data;

    logger.debug(`Processing price update: ${exchange}:${symbol}`, {
      price,
      volume,
    });

    await job.updateProgress(25);

    const existingPrice = await InstrumentPriceRepository.findLatest(symbol, exchange, tenantId);

    await job.updateProgress(50);

    const priceData = await InstrumentPriceRepository.create({
      symbol,
      exchange,
      close: price,
      high,
      low,
      open: openPrice,
      volume,
      timestamp: new Date(timestamp),
      tenantId,
    });

    await job.updateProgress(75);

    const hasSignificantChange = existingPrice && Math.abs((price - existingPrice.close!) / existingPrice.close! * 100) > 2;

    await job.updateProgress(100);

    logger.debug(`Price update completed: ${exchange}:${symbol}`, {
      price,
      significantChange: hasSignificantChange,
    });

    return {
      success: true,
      symbol,
      exchange,
      price,
      volume,
      significantChange: hasSignificantChange,
    };
  } catch (error) {
    logger.error(`Price update failed: ${job.data.symbol}`, error);
    throw error;
  }
}
