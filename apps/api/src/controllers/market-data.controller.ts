import type { Request, Response } from 'express';
import MarketDataService from '../services/market-data.service.js';
import { createLogger } from '../utils/logger.js';
import { createSuccessResponse, createErrorResponse } from '@repo/utils';
import { AppError } from '@repo/types';

const logger = createLogger('MarketDataController');

export class MarketDataController {
  private service: MarketDataService;

  constructor() {
    this.service = new MarketDataService();
  }

  async getMarketStatus(req: Request, res: Response): Promise<void> {
    try {
      const { exchange } = req.query;
      if (!exchange) throw new AppError('EXCHANGE_REQUIRED', 'Exchange is required', 400);

      const status = await this.service.getMarketStatus(exchange as string);
      res.status(200).json(createSuccessResponse({ status }, 'Market status retrieved'));
    } catch (error) {
      logger.error('Error getting market status', error);
      const appError = error instanceof AppError ? error : new AppError('STATUS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getMarketHolidays(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, year } = req.query;
      if (!exchange) throw new AppError('EXCHANGE_REQUIRED', 'Exchange is required', 400);

      const holidays = await this.service.getMarketHolidays(exchange as string, year ? parseInt(year as string) : undefined);
      res.status(200).json(createSuccessResponse({ holidays }, 'Market holidays retrieved'));
    } catch (error) {
      logger.error('Error getting market holidays', error);
      const appError = error instanceof AppError ? error : new AppError('HOLIDAYS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getExchanges(req: Request, res: Response): Promise<void> {
    try {
      const exchanges = await this.service.getExchanges();
      res.status(200).json(createSuccessResponse({ exchanges }, 'Exchanges retrieved'));
    } catch (error) {
      logger.error('Error getting exchanges', error);
      const appError = error instanceof AppError ? error : new AppError('EXCHANGES_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getIndices(req: Request, res: Response): Promise<void> {
    try {
      const { exchange } = req.query;
      if (!exchange) throw new AppError('EXCHANGE_REQUIRED', 'Exchange is required', 400);

      const indices = await this.service.getIndices(exchange as string);
      res.status(200).json(createSuccessResponse({ indices }, 'Indices retrieved'));
    } catch (error) {
      logger.error('Error getting indices', error);
      const appError = error instanceof AppError ? error : new AppError('INDICES_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async listInstruments(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, type, sector, page = 1, limit = 50, search } = req.query;

      let result;
      if (search) {
        result = await this.service.searchInstruments(search as string, parseInt(page as string), parseInt(limit as string));
      } else {
        result = await this.service.listInstruments(
          exchange as string,
          type as string,
          sector as string,
          parseInt(page as string),
          parseInt(limit as string)
        );
      }

      res.status(200).json(createSuccessResponse(result, 'Instruments retrieved'));
    } catch (error) {
      logger.error('Error listing instruments', error);
      const appError = error instanceof AppError ? error : new AppError('LIST_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getInstrument(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const instrument = await this.service.getInstrumentById(id);
      res.status(200).json(createSuccessResponse({ instrument }, 'Instrument retrieved'));
    } catch (error) {
      logger.error('Error getting instrument', error);
      const appError = error instanceof AppError ? error : new AppError('GET_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getGainers(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, limit = 10 } = req.query;
      if (!exchange) throw new AppError('EXCHANGE_REQUIRED', 'Exchange is required', 400);

      const gainers = await this.service.getTopGainers(exchange as string, parseInt(limit as string));
      res.status(200).json(createSuccessResponse({ gainers }, 'Top gainers retrieved'));
    } catch (error) {
      logger.error('Error getting gainers', error);
      const appError = error instanceof AppError ? error : new AppError('GAINERS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getLosers(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, limit = 10 } = req.query;
      if (!exchange) throw new AppError('EXCHANGE_REQUIRED', 'Exchange is required', 400);

      const losers = await this.service.getTopLosers(exchange as string, parseInt(limit as string));
      res.status(200).json(createSuccessResponse({ losers }, 'Top losers retrieved'));
    } catch (error) {
      logger.error('Error getting losers', error);
      const appError = error instanceof AppError ? error : new AppError('LOSERS_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getMostActive(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, limit = 10 } = req.query;
      if (!exchange) throw new AppError('EXCHANGE_REQUIRED', 'Exchange is required', 400);

      const active = await this.service.getMostActive(exchange as string, parseInt(limit as string));
      res.status(200).json(createSuccessResponse({ active }, 'Most active instruments retrieved'));
    } catch (error) {
      logger.error('Error getting most active', error);
      const appError = error instanceof AppError ? error : new AppError('ACTIVE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getPrice(req: Request, res: Response): Promise<void> {
    try {
      const { symbol, exchange } = req.params;
      if (!symbol || !exchange) throw new AppError('PARAMS_REQUIRED', 'Symbol and exchange are required', 400);

      const price = await this.service.getLatestPrice(symbol, exchange);
      res.status(200).json(createSuccessResponse({ price }, 'Price retrieved'));
    } catch (error) {
      logger.error('Error getting price', error);
      const appError = error instanceof AppError ? error : new AppError('PRICE_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async getPriceHistory(req: Request, res: Response): Promise<void> {
    try {
      const { symbol, exchange } = req.params;
      const { period = '1DAY', limit = 100 } = req.query;

      if (!symbol || !exchange) throw new AppError('PARAMS_REQUIRED', 'Symbol and exchange are required', 400);

      const history = await this.service.getPriceHistory(symbol, exchange, period as string, parseInt(limit as string));
      res.status(200).json(createSuccessResponse({ history }, 'Price history retrieved'));
    } catch (error) {
      logger.error('Error getting price history', error);
      const appError = error instanceof AppError ? error : new AppError('HISTORY_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async syncInstruments(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, instruments } = req.body;

      if (!exchange || !Array.isArray(instruments)) throw new AppError('INVALID_INPUT', 'Invalid input', 400);

      const result = await this.service.syncInstruments(exchange, instruments);
      res.status(200).json(createSuccessResponse(result, 'Instruments synced'));
    } catch (error) {
      logger.error('Error syncing instruments', error);
      const appError = error instanceof AppError ? error : new AppError('SYNC_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }

  async syncPrices(req: Request, res: Response): Promise<void> {
    try {
      const { exchange, prices } = req.body;

      if (!exchange || !Array.isArray(prices)) throw new AppError('INVALID_INPUT', 'Invalid input', 400);

      const result = await this.service.syncPrices(exchange, prices);
      res.status(200).json(createSuccessResponse(result, 'Prices synced'));
    } catch (error) {
      logger.error('Error syncing prices', error);
      const appError = error instanceof AppError ? error : new AppError('SYNC_ERROR', (error as any).message, 500);
      res.status(appError.statusCode).json(createErrorResponse(appError));
    }
  }
}

export default MarketDataController;
