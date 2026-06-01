import { Server, Socket, Namespace } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import InstrumentPriceRepository from '../../database/repositories/InstrumentPriceRepository.js';
import { checkSocketTenantAccess } from '../middlewares/socket-rbac.middleware.js';

const logger = createLogger('MarketNamespace');

export function setupMarketNamespace(io: Server): Namespace {
  const namespace = io.of('/market');

  namespace.on('connection', (socket: Socket) => {
    logger.info('Client connected to /market namespace', { socketId: socket.id });

    socket.on('subscribe:symbol', async (data: { symbol: string; exchange: string }) => {
      try {
        const tenantId = (socket as any).tenantId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const room = `market:${data.exchange}:${data.symbol}`;
        socket.join(room);

        const latestPrice = await InstrumentPriceRepository.findLatest(data.symbol, data.exchange, tenantId);

        socket.emit('market:subscribed', {
          symbol: data.symbol,
          exchange: data.exchange,
          currentPrice: latestPrice?.close,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to symbol', {
          socketId: socket.id,
          symbol: data.symbol,
          exchange: data.exchange,
        });
      } catch (error) {
        logger.error('Error subscribing to symbol', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe to symbol',
        });
      }
    });

    socket.on('unsubscribe:symbol', (data: { symbol: string; exchange: string }) => {
      try {
        const room = `market:${data.exchange}:${data.symbol}`;
        socket.leave(room);

        logger.info('Client unsubscribed from symbol', {
          socketId: socket.id,
          symbol: data.symbol,
          exchange: data.exchange,
        });
      } catch (error) {
        logger.error('Error unsubscribing from symbol', error);
      }
    });

    socket.on('get:quote', async (data: { symbol: string; exchange: string }, callback) => {
      try {
        const tenantId = (socket as any).tenantId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return callback({
            success: false,
            error: 'Access denied',
          });
        }

        const price = await InstrumentPriceRepository.findLatest(data.symbol, data.exchange, tenantId);

        callback({
          success: true,
          data: {
            symbol: data.symbol,
            exchange: data.exchange,
            price: price?.close || 0,
            high: price?.high || 0,
            low: price?.low || 0,
            open: price?.open || 0,
            volume: price?.volume || 0,
            timestamp: price?.timestamp,
          },
        });
      } catch (error) {
        logger.error('Error fetching quote', error);
        callback({
          success: false,
          error: 'Failed to fetch quote',
        });
      }
    });

    socket.on('disconnect', () => {
      logger.info('Client disconnected from /market namespace', { socketId: socket.id });
    });
  });

  return namespace;
}

export function broadcastPriceUpdate(
  io: Server,
  data: {
    symbol: string;
    exchange: string;
    price: number;
    high: number;
    low: number;
    open: number;
    volume: number;
    timestamp: Date;
  }
): void {
  const room = `market:${data.exchange}:${data.symbol}`;
  io.of('/market').to(room).emit('market:priceUpdate', {
    symbol: data.symbol,
    exchange: data.exchange,
    price: data.price,
    high: data.high,
    low: data.low,
    open: data.open,
    volume: data.volume,
    timestamp: data.timestamp,
  });
}
