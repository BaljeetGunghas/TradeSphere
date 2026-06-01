import { Server, Socket, Namespace } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import OrderRepository from '../../database/repositories/OrderRepository.js';
import ExecutionRepository from '../../database/repositories/ExecutionRepository.js';
import PositionRepository from '../../database/repositories/PositionRepository.js';
import { checkSocketRole, checkSocketTenantAccess, checkSocketOwnership } from '../middlewares/socket-rbac.middleware.js';

const logger = createLogger('TradingNamespace');

export function setupTradingNamespace(io: Server): Namespace {
  const namespace = io.of('/trading');

  namespace.on('connection', (socket: Socket) => {
    logger.info('Client connected to /trading namespace', { socketId: socket.id });

    socket.on('subscribe:portfolio', async (data: { portfolioId: string }) => {
      try {
        const tenantId = (socket as any).tenantId;
        const userId = (socket as any).userId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const portfolio = await require('../../database/repositories/PortfolioRepository.js').default.findById(
          data.portfolioId,
          tenantId
        );

        if (!portfolio || (portfolio.clientId !== userId && (socket as any).role !== 'ADMIN')) {
          return socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Portfolio not found',
          });
        }

        const room = `portfolio:${data.portfolioId}`;
        socket.join(room);

        socket.emit('trading:subscribed', {
          portfolioId: data.portfolioId,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to portfolio', {
          socketId: socket.id,
          portfolioId: data.portfolioId,
        });
      } catch (error) {
        logger.error('Error subscribing to portfolio', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe to portfolio',
        });
      }
    });

    socket.on('unsubscribe:portfolio', (data: { portfolioId: string }) => {
      try {
        const room = `portfolio:${data.portfolioId}`;
        socket.leave(room);

        logger.info('Client unsubscribed from portfolio', {
          socketId: socket.id,
          portfolioId: data.portfolioId,
        });
      } catch (error) {
        logger.error('Error unsubscribing from portfolio', error);
      }
    });

    socket.on('subscribe:orders', async (data: { clientId: string }) => {
      try {
        const tenantId = (socket as any).tenantId;
        const userId = (socket as any).userId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        if (data.clientId !== userId && (socket as any).role !== 'ADMIN') {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const room = `orders:${data.clientId}`;
        socket.join(room);

        socket.emit('trading:subscribed', {
          type: 'orders',
          clientId: data.clientId,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to orders', {
          socketId: socket.id,
          clientId: data.clientId,
        });
      } catch (error) {
        logger.error('Error subscribing to orders', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe to orders',
        });
      }
    });

    socket.on('unsubscribe:orders', (data: { clientId: string }) => {
      try {
        const room = `orders:${data.clientId}`;
        socket.leave(room);

        logger.info('Client unsubscribed from orders', {
          socketId: socket.id,
          clientId: data.clientId,
        });
      } catch (error) {
        logger.error('Error unsubscribing from orders', error);
      }
    });

    socket.on('get:portfolio-summary', async (data: { portfolioId: string }, callback) => {
      try {
        const tenantId = (socket as any).tenantId;
        const userId = (socket as any).userId;

        const portfolio = await require('../../database/repositories/PortfolioRepository.js').default.findById(
          data.portfolioId,
          tenantId
        );

        if (!portfolio || (portfolio.clientId !== userId && (socket as any).role !== 'ADMIN')) {
          return callback({
            success: false,
            error: 'Access denied',
          });
        }

        const positions = await PositionRepository.findByPortfolio(data.portfolioId, tenantId);
        const totalMarketValue = positions.reduce((sum, p) => sum + (p.marketValue || 0), 0);
        const totalPnL = positions.reduce((sum, p) => sum + (p.pnl || 0), 0);

        callback({
          success: true,
          data: {
            portfolioId: data.portfolioId,
            totalCapital: portfolio.totalCapital,
            availableCapital: portfolio.availableCapital,
            marketValue: totalMarketValue,
            pnl: totalPnL,
            positions: positions.length,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        logger.error('Error fetching portfolio summary', error);
        callback({
          success: false,
          error: 'Failed to fetch portfolio summary',
        });
      }
    });

    socket.on('disconnect', () => {
      logger.info('Client disconnected from /trading namespace', { socketId: socket.id });
    });
  });

  return namespace;
}

export function broadcastOrderUpdate(
  io: Server,
  data: {
    portfolioId: string;
    orderId: string;
    status: string;
    filledQuantity: number;
    averagePrice: number;
  }
): void {
  io.of('/trading').to(`portfolio:${data.portfolioId}`).emit('trading:orderUpdate', data);
}

export function broadcastExecutionUpdate(
  io: Server,
  data: {
    clientId: string;
    executionId: string;
    orderId: string;
    quantity: number;
    price: number;
  }
): void {
  io.of('/trading').to(`orders:${data.clientId}`).emit('trading:executionUpdate', data);
}

export function broadcastPositionUpdate(
  io: Server,
  data: {
    portfolioId: string;
    positionId: string;
    marketValue: number;
    pnl: number;
  }
): void {
  io.of('/trading').to(`portfolio:${data.portfolioId}`).emit('trading:positionUpdate', data);
}
