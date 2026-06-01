import { v4 as uuidv4 } from 'uuid';
import PositionRepository from '../database/repositories/PositionRepository.js';
import TradeRepository from '../database/repositories/TradeRepository.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('PositionService');

export default class PositionService {
  static async createPosition(data: any): Promise<any> {
    try {
      const position = await PositionRepository.create({
        ...data,
        _id: uuidv4(),
        isOpen: true,
      });
      return position;
    } catch (error) {
      logger.error('Failed to create position', error);
      throw error;
    }
  }

  static async getPosition(id: string, tenantId: string): Promise<any> {
    try {
      return await PositionRepository.findById(id, tenantId);
    } catch (error) {
      logger.error('Failed to get position', error);
      throw error;
    }
  }

  static async listOpenPositions(clientId: string, tenantId: string, page: number, limit: number): Promise<any> {
    try {
      return await PositionRepository.findOpenPositions(clientId, tenantId, page, limit);
    } catch (error) {
      logger.error('Failed to list open positions', error);
      throw error;
    }
  }

  static async getAllPositions(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await PositionRepository.findByClient(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get all positions', error);
      throw error;
    }
  }

  static async getIntradayPositions(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await PositionRepository.findByPositionType(clientId, 'INTRADAY', tenantId);
    } catch (error) {
      logger.error('Failed to get intraday positions', error);
      throw error;
    }
  }

  static async getDeliveryPositions(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await PositionRepository.findByPositionType(clientId, 'DELIVERY', tenantId);
    } catch (error) {
      logger.error('Failed to get delivery positions', error);
      throw error;
    }
  }

  static async updatePositionWithTrade(clientId: string, symbol: string, exchange: string, trade: any, tenantId: string): Promise<any> {
    try {
      let position = await PositionRepository.findByClientAndSymbol(clientId, symbol, exchange, 'INTRADAY', tenantId);

      if (!position) {
        position = await PositionRepository.create({
          _id: uuidv4(),
          clientId,
          symbol,
          exchange,
          positionType: 'INTRADAY',
          quantity: 0,
          averageBuyPrice: 0,
          averageSellPrice: 0,
          buyQuantity: 0,
          sellQuantity: 0,
          buyValue: 0,
          sellValue: 0,
          netQuantity: 0,
          marketValue: 0,
          pnl: 0,
          pnlPercent: 0,
          lastPrice: trade.executionPrice,
          isOpen: true,
          tenantId,
        });
      }

      let buyQty = position.buyQuantity;
      let sellQty = position.sellQuantity;
      let buyVal = position.buyValue;
      let sellVal = position.sellValue;

      if (trade.side === 'BUY') {
        buyQty += trade.quantity;
        buyVal += trade.totalValue;
      } else {
        sellQty += trade.quantity;
        sellVal += trade.totalValue;
      }

      const netQty = buyQty - sellQty;
      const avgBuyPrice = buyQty > 0 ? buyVal / buyQty : 0;
      const avgSellPrice = sellQty > 0 ? sellVal / sellQty : 0;
      const marketValue = netQty * trade.executionPrice;
      const pnl = marketValue - buyVal + sellVal;
      const pnlPercent = buyVal > 0 ? (pnl / buyVal) * 100 : 0;

      return await PositionRepository.update(position._id, tenantId, {
        buyQuantity: buyQty,
        sellQuantity: sellQty,
        buyValue: buyVal,
        sellValue: sellVal,
        netQuantity: netQty,
        quantity: netQty,
        averageBuyPrice: avgBuyPrice,
        averageSellPrice: avgSellPrice,
        marketValue,
        pnl,
        pnlPercent,
        lastPrice: trade.executionPrice,
        isOpen: netQty !== 0,
      });
    } catch (error) {
      logger.error('Failed to update position with trade', error);
      throw error;
    }
  }

  static async updatePositionPrice(id: string, tenantId: string, lastPrice: number): Promise<any> {
    try {
      return await PositionRepository.updatePrice(id, tenantId, lastPrice);
    } catch (error) {
      logger.error('Failed to update position price', error);
      throw error;
    }
  }

  static async closePosition(id: string, tenantId: string): Promise<any> {
    try {
      return await PositionRepository.closePosition(id, tenantId);
    } catch (error) {
      logger.error('Failed to close position', error);
      throw error;
    }
  }

  static async getPositionSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      return await PositionRepository.getPositionSummary(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get position summary', error);
      throw error;
    }
  }

  static async getPnlSummary(clientId: string, tenantId: string): Promise<any> {
    try {
      return await PositionRepository.getPnlSummary(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get PnL summary', error);
      throw error;
    }
  }

  static async getTopGainers(clientId: string, tenantId: string, limit?: number): Promise<any[]> {
    try {
      return await PositionRepository.getTopGainers(clientId, tenantId, limit || 10);
    } catch (error) {
      logger.error('Failed to get top gainers', error);
      throw error;
    }
  }

  static async getTopLosers(clientId: string, tenantId: string, limit?: number): Promise<any[]> {
    try {
      return await PositionRepository.getTopLosers(clientId, tenantId, limit || 10);
    } catch (error) {
      logger.error('Failed to get top losers', error);
      throw error;
    }
  }

  static async getClosedPositions(clientId: string, tenantId: string): Promise<any[]> {
    try {
      return await PositionRepository.findClosedPositions(clientId, tenantId);
    } catch (error) {
      logger.error('Failed to get closed positions', error);
      throw error;
    }
  }

  static async getPositionBySymbol(clientId: string, symbol: string, exchange: string, tenantId: string): Promise<any> {
    try {
      const position = await PositionRepository.findByClientAndSymbol(clientId, symbol, exchange, 'INTRADAY', tenantId);
      return position || null;
    } catch (error) {
      logger.error('Failed to get position by symbol', error);
      throw error;
    }
  }

  static async syncPositionsWithTrades(clientId: string, tenantId: string): Promise<any> {
    try {
      const trades = await TradeRepository.findByClientId(clientId, tenantId, 1, 1000);
      const groupedBySymbol: Record<string, any[]> = {};

      trades.data.forEach(trade => {
        const key = `${trade.symbol}-${trade.exchange}`;
        if (!groupedBySymbol[key]) groupedBySymbol[key] = [];
        groupedBySymbol[key].push(trade);
      });

      const results = [];
      for (const [key, tradeList] of Object.entries(groupedBySymbol)) {
        const [symbol, exchange] = key.split('-');
        let position = await PositionRepository.findByClientAndSymbol(clientId, symbol, exchange, 'INTRADAY', tenantId);

        if (!position) {
          position = await PositionRepository.create({
            _id: uuidv4(),
            clientId,
            symbol,
            exchange: exchange as any,
            positionType: 'INTRADAY',
            quantity: 0,
            buyQuantity: 0,
            sellQuantity: 0,
            buyValue: 0,
            sellValue: 0,
            netQuantity: 0,
            tenantId,
            isOpen: true,
          });
        }

        let buyQty = 0,
          sellQty = 0,
          buyVal = 0,
          sellVal = 0;

        tradeList.forEach(trade => {
          if (trade.side === 'BUY') {
            buyQty += trade.quantity;
            buyVal += trade.totalValue;
          } else {
            sellQty += trade.quantity;
            sellVal += trade.totalValue;
          }
        });

        const netQty = buyQty - sellQty;
        const avgBuyPrice = buyQty > 0 ? buyVal / buyQty : 0;
        const avgSellPrice = sellQty > 0 ? sellVal / sellQty : 0;

        const updated = await PositionRepository.update(position._id, tenantId, {
          buyQuantity: buyQty,
          sellQuantity: sellQty,
          buyValue: buyVal,
          sellValue: sellVal,
          netQuantity: netQty,
          quantity: netQty,
          averageBuyPrice: avgBuyPrice,
          averageSellPrice: avgSellPrice,
          isOpen: netQty !== 0,
        });

        results.push(updated);
      }

      return results;
    } catch (error) {
      logger.error('Failed to sync positions', error);
      throw error;
    }
  }
}
