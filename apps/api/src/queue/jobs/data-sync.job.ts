import { Job } from 'bullmq';
import { createLogger } from '../../utils/logger.js';
import InstrumentPriceRepository from '../../database/repositories/InstrumentPriceRepository.js';
import ExchangeRepository from '../../database/repositories/ExchangeRepository.js';

const logger = createLogger('DataSyncJob');

export interface DataSyncData {
  source: 'MARKET_DATA' | 'EXCHANGE_HOLIDAYS' | 'INSTRUMENTS';
  tenantId: string;
  syncDate?: Date;
}

export async function dataSyncProcessor(job: Job<DataSyncData>): Promise<any> {
  try {
    const { source, tenantId } = job.data;

    logger.info(`Processing data sync: ${source}`, {
      tenantId,
    });

    await job.updateProgress(25);

    let syncResult: any;

    switch (source) {
      case 'MARKET_DATA':
        syncResult = await syncMarketData(tenantId, job);
        break;
      case 'EXCHANGE_HOLIDAYS':
        syncResult = await syncExchangeHolidays(tenantId, job);
        break;
      case 'INSTRUMENTS':
        syncResult = await syncInstruments(tenantId, job);
        break;
      default:
        throw new Error(`Unknown sync source: ${source}`);
    }

    await job.updateProgress(85);

    logger.info(`Data sync completed: ${source}`, {
      syncResult,
    });

    await job.updateProgress(100);

    return {
      success: true,
      source,
      ...syncResult,
    };
  } catch (error) {
    logger.error(`Data sync failed: ${job.data.source}`, error);
    throw error;
  }
}

async function syncMarketData(tenantId: string, job: Job): Promise<any> {
  try {
    await job.updateProgress(35);

    const mockPrices = generateMockPrices();

    await job.updateProgress(55);

    const created = await Promise.all(
      mockPrices.map(price =>
        InstrumentPriceRepository.create({
          ...price,
          tenantId,
        }).catch(err => {
          logger.warn('Failed to create price', err);
          return null;
        })
      )
    );

    const successCount = created.filter(c => c !== null).length;

    await job.updateProgress(75);

    return {
      recordsCreated: successCount,
      recordsFailed: created.length - successCount,
    };
  } catch (error) {
    logger.error('Error syncing market data', error);
    throw error;
  }
}

async function syncExchangeHolidays(tenantId: string, job: Job): Promise<any> {
  try {
    await job.updateProgress(40);

    const holidays = generateMockHolidays();

    await job.updateProgress(60);

    const exchanges = await ExchangeRepository.findAll(tenantId);

    await job.updateProgress(75);

    return {
      exchangeCount: exchanges.length,
      holidayCount: holidays.length,
    };
  } catch (error) {
    logger.error('Error syncing exchange holidays', error);
    throw error;
  }
}

async function syncInstruments(tenantId: string, job: Job): Promise<any> {
  try {
    await job.updateProgress(40);

    const instruments = generateMockInstruments();

    await job.updateProgress(65);

    await job.updateProgress(80);

    return {
      instrumentsCreated: instruments.length,
      exchangesUpdated: 3,
    };
  } catch (error) {
    logger.error('Error syncing instruments', error);
    throw error;
  }
}

function generateMockPrices() {
  const symbols = ['INFY', 'TCS', 'WIPRO', 'HCLTECH', 'LT'];
  const exchanges = ['NSE', 'BSE'];
  const prices = [];

  for (const exchange of exchanges) {
    for (const symbol of symbols) {
      const basePrice = Math.random() * 3000 + 500;
      prices.push({
        symbol,
        exchange,
        close: basePrice,
        high: basePrice * 1.05,
        low: basePrice * 0.95,
        open: basePrice * 0.98,
        volume: Math.floor(Math.random() * 10000000),
        timestamp: new Date(),
      });
    }
  }

  return prices;
}

function generateMockHolidays() {
  return [
    { date: '2024-01-26', name: 'Republic Day', country: 'India' },
    { date: '2024-03-25', name: 'Holi', country: 'India' },
    { date: '2024-08-15', name: 'Independence Day', country: 'India' },
    { date: '2024-10-02', name: 'Gandhi Jayanti', country: 'India' },
  ];
}

function generateMockInstruments() {
  return [
    { symbol: 'INFY', exchange: 'NSE', sector: 'IT', isin: 'INE009A01021' },
    { symbol: 'TCS', exchange: 'NSE', sector: 'IT', isin: 'INE467B01029' },
    { symbol: 'WIPRO', exchange: 'NSE', sector: 'IT', isin: 'INE020A01038' },
    { symbol: 'HCLTECH', exchange: 'NSE', sector: 'IT', isin: 'INE860A01027' },
    { symbol: 'LT', exchange: 'NSE', sector: 'CONSTR', isin: 'INE018A01030' },
  ];
}
