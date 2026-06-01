import { Server } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import {
  broadcastPriceUpdate,
  broadcastOrderUpdate,
  broadcastExecutionUpdate,
  broadcastPositionUpdate,
  broadcastNotification,
  broadcastTenantNotification,
  broadcastAnalyticsUpdate,
  broadcastLeaderboardUpdate,
  broadcastReportProgress,
  broadcastJobProgress,
  broadcastReportCompletion,
} from '../namespaces/index.js';

const logger = createLogger('SocketBroadcast');

export class SocketBroadcaster {
  private io: Server;

  constructor(io: Server) {
    this.io = io;
  }

  broadcastPriceUpdate(data: {
    symbol: string;
    exchange: string;
    price: number;
    high: number;
    low: number;
    open: number;
    volume: number;
    timestamp: Date;
  }): void {
    try {
      broadcastPriceUpdate(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting price update', error);
    }
  }

  broadcastOrderUpdate(data: {
    portfolioId: string;
    orderId: string;
    status: string;
    filledQuantity: number;
    averagePrice: number;
  }): void {
    try {
      broadcastOrderUpdate(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting order update', error);
    }
  }

  broadcastExecutionUpdate(data: {
    clientId: string;
    executionId: string;
    orderId: string;
    quantity: number;
    price: number;
  }): void {
    try {
      broadcastExecutionUpdate(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting execution update', error);
    }
  }

  broadcastPositionUpdate(data: {
    portfolioId: string;
    positionId: string;
    marketValue: number;
    pnl: number;
  }): void {
    try {
      broadcastPositionUpdate(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting position update', error);
    }
  }

  broadcastNotification(data: {
    userId?: string;
    tenantId?: string;
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
  }): void {
    try {
      broadcastNotification(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting notification', error);
    }
  }

  broadcastTenantNotification(
    tenantId: string,
    data: {
      type: string;
      title: string;
      message: string;
      data?: Record<string, any>;
    }
  ): void {
    try {
      broadcastTenantNotification(this.io, tenantId, data);
    } catch (error) {
      logger.error('Error broadcasting tenant notification', error);
    }
  }

  broadcastAnalyticsUpdate(data: {
    portfolioId: string;
    metrics: Record<string, any>;
  }): void {
    try {
      broadcastAnalyticsUpdate(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting analytics update', error);
    }
  }

  broadcastLeaderboardUpdate(data: {
    leaderboardType: string;
    period: string;
    entries: any[];
  }): void {
    try {
      broadcastLeaderboardUpdate(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting leaderboard update', error);
    }
  }

  broadcastReportProgress(data: {
    reportId: string;
    status: string;
    progress: number;
    message?: string;
  }): void {
    try {
      broadcastReportProgress(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting report progress', error);
    }
  }

  broadcastJobProgress(data: {
    jobId: string;
    status: string;
    progress: number;
    message?: string;
  }): void {
    try {
      broadcastJobProgress(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting job progress', error);
    }
  }

  broadcastReportCompletion(data: {
    reportId: string;
    storageUrl: string;
    fileSize: number;
  }): void {
    try {
      broadcastReportCompletion(this.io, data);
    } catch (error) {
      logger.error('Error broadcasting report completion', error);
    }
  }
}

export function getSocketBroadcaster(io: Server): SocketBroadcaster {
  return new SocketBroadcaster(io);
}
