import { Socket } from 'socket.io';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('SocketEvents');

export class SocketEvents {
  static readonly EVENTS = {
    // Connection events
    CONNECT: 'connect',
    DISCONNECT: 'disconnect',
    ERROR: 'error',

    // Market events
    MARKET_SUBSCRIBE: 'market:subscribe',
    MARKET_UNSUBSCRIBE: 'market:unsubscribe',
    MARKET_PRICE_UPDATE: 'market:priceUpdate',
    MARKET_SUBSCRIBED: 'market:subscribed',
    MARKET_QUOTE: 'market:quote',

    // Trading events
    TRADING_SUBSCRIBE_PORTFOLIO: 'trading:subscribe:portfolio',
    TRADING_UNSUBSCRIBE_PORTFOLIO: 'trading:unsubscribe:portfolio',
    TRADING_SUBSCRIBED: 'trading:subscribed',
    TRADING_ORDER_UPDATE: 'trading:orderUpdate',
    TRADING_EXECUTION_UPDATE: 'trading:executionUpdate',
    TRADING_POSITION_UPDATE: 'trading:positionUpdate',
    TRADING_SUBSCRIBE_ORDERS: 'trading:subscribe:orders',
    TRADING_UNSUBSCRIBE_ORDERS: 'trading:unsubscribe:orders',

    // Notification events
    NOTIFICATION_NEW: 'notification:new',
    NOTIFICATION_READ: 'notification:read',
    NOTIFICATION_SUBSCRIBE: 'notification:subscribe:user',
    NOTIFICATION_UNSUBSCRIBE: 'notification:unsubscribe:user',
    NOTIFICATION_SUBSCRIBE_TENANT: 'notification:subscribe:tenant',

    // Analytics events
    ANALYTICS_SUBSCRIBE_PORTFOLIO: 'analytics:subscribe:portfolio',
    ANALYTICS_UNSUBSCRIBE_PORTFOLIO: 'analytics:unsubscribe:portfolio',
    ANALYTICS_SUBSCRIBED: 'analytics:subscribed',
    ANALYTICS_UPDATE: 'analytics:update',
    ANALYTICS_LEADERBOARD_SUBSCRIBE: 'analytics:subscribe:leaderboard',
    ANALYTICS_LEADERBOARD_UPDATE: 'analytics:leaderboard-update',

    // Reporting events
    REPORTING_SUBSCRIBE: 'reporting:subscribe:report',
    REPORTING_UNSUBSCRIBE: 'reporting:unsubscribe:report',
    REPORTING_SUBSCRIBED: 'reporting:subscribed',
    REPORTING_PROGRESS: 'reporting:progress',
    REPORTING_COMPLETED: 'reporting:completed',
    REPORTING_JOB_SUBSCRIBE: 'reporting:subscribe:job',
    REPORTING_JOB_PROGRESS: 'reporting:job-progress',

    // Health check
    PING: 'ping',
    PONG: 'pong',
  };

  static on(socket: Socket, event: string, handler: (...args: any[]) => void): void {
    socket.on(event, handler);
    logger.debug('Socket event listener registered', {
      socketId: socket.id,
      event,
    });
  }

  static off(socket: Socket, event: string, handler?: (...args: any[]) => void): void {
    if (handler) {
      socket.off(event, handler);
    } else {
      socket.off(event);
    }
    logger.debug('Socket event listener removed', {
      socketId: socket.id,
      event,
    });
  }

  static emit(socket: Socket, event: string, data?: any): void {
    socket.emit(event, data);
    logger.debug('Socket event emitted', {
      socketId: socket.id,
      event,
    });
  }

  static emitWithAck(socket: Socket, event: string, data: any, callback: (...args: any[]) => void): void {
    socket.emit(event, data, callback);
    logger.debug('Socket event emitted with ack', {
      socketId: socket.id,
      event,
    });
  }

  static handleDisconnect(socket: Socket, onDisconnect: () => void): void {
    socket.on('disconnect', () => {
      logger.info('Socket disconnected', {
        socketId: socket.id,
        reason: socket.disconnectReason,
      });
      onDisconnect();
    });
  }

  static handleError(socket: Socket, onError: (error: any) => void): void {
    socket.on('error', (error: any) => {
      logger.error('Socket error', {
        socketId: socket.id,
        error,
      });
      onError(error);
    });
  }

  static handlePing(socket: Socket): void {
    socket.on(this.EVENTS.PING, () => {
      socket.emit(this.EVENTS.PONG);
    });
  }

  static removeAllListeners(socket: Socket): void {
    socket.removeAllListeners();
    logger.debug('All socket event listeners removed', {
      socketId: socket.id,
    });
  }
}
