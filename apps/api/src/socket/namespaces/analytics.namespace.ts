import { Server, Socket, Namespace } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import AnalyticsSnapshotRepository from '../../database/repositories/AnalyticsSnapshotRepository.js';
import LeaderboardRepository from '../../database/repositories/LeaderboardRepository.js';
import { checkSocketTenantAccess } from '../middlewares/socket-rbac.middleware.js';

const logger = createLogger('AnalyticsNamespace');

export function setupAnalyticsNamespace(io: Server): Namespace {
  const namespace = io.of('/analytics');

  namespace.on('connection', (socket: Socket) => {
    logger.info('Client connected to /analytics namespace', { socketId: socket.id });

    socket.on('subscribe:portfolio-analytics', async (data: { portfolioId: string }) => {
      try {
        const tenantId = (socket as any).tenantId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const room = `analytics:portfolio:${data.portfolioId}`;
        socket.join(room);

        const latestSnapshot = await AnalyticsSnapshotRepository.findByPortfolioLatest(data.portfolioId, tenantId);

        socket.emit('analytics:subscribed', {
          portfolioId: data.portfolioId,
          latestSnapshot,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to portfolio analytics', {
          socketId: socket.id,
          portfolioId: data.portfolioId,
        });
      } catch (error) {
        logger.error('Error subscribing to portfolio analytics', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe',
        });
      }
    });

    socket.on('unsubscribe:portfolio-analytics', (data: { portfolioId: string }) => {
      try {
        const room = `analytics:portfolio:${data.portfolioId}`;
        socket.leave(room);

        logger.info('Client unsubscribed from portfolio analytics', {
          socketId: socket.id,
          portfolioId: data.portfolioId,
        });
      } catch (error) {
        logger.error('Error unsubscribing from portfolio analytics', error);
      }
    });

    socket.on('subscribe:leaderboard', async (data: { leaderboardType: string; period: string }) => {
      try {
        const tenantId = (socket as any).tenantId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const room = `leaderboard:${data.leaderboardType}:${data.period}`;
        socket.join(room);

        const leaderboard = await LeaderboardRepository.findByType(
          data.leaderboardType,
          data.period,
          tenantId,
          1,
          100
        );

        socket.emit('analytics:leaderboard-subscribed', {
          leaderboardType: data.leaderboardType,
          period: data.period,
          entries: leaderboard.data,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to leaderboard', {
          socketId: socket.id,
          leaderboardType: data.leaderboardType,
          period: data.period,
        });
      } catch (error) {
        logger.error('Error subscribing to leaderboard', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe',
        });
      }
    });

    socket.on('unsubscribe:leaderboard', (data: { leaderboardType: string; period: string }) => {
      try {
        const room = `leaderboard:${data.leaderboardType}:${data.period}`;
        socket.leave(room);

        logger.info('Client unsubscribed from leaderboard', {
          socketId: socket.id,
          leaderboardType: data.leaderboardType,
          period: data.period,
        });
      } catch (error) {
        logger.error('Error unsubscribing from leaderboard', error);
      }
    });

    socket.on('get:portfolio-metrics', async (data: { portfolioId: string; period: string }, callback) => {
      try {
        const tenantId = (socket as any).tenantId;

        const snapshot = await AnalyticsSnapshotRepository.findByPortfolioAndPeriod(
          data.portfolioId,
          data.period,
          tenantId
        );

        callback({
          success: true,
          data: snapshot,
        });
      } catch (error) {
        logger.error('Error fetching portfolio metrics', error);
        callback({
          success: false,
          error: 'Failed to fetch metrics',
        });
      }
    });

    socket.on('disconnect', () => {
      logger.info('Client disconnected from /analytics namespace', { socketId: socket.id });
    });
  });

  return namespace;
}

export function broadcastAnalyticsUpdate(
  io: Server,
  data: {
    portfolioId: string;
    metrics: Record<string, any>;
  }
): void {
  io.of('/analytics')
    .to(`analytics:portfolio:${data.portfolioId}`)
    .emit('analytics:update', {
      portfolioId: data.portfolioId,
      metrics: data.metrics,
      timestamp: new Date().toISOString(),
    });
}

export function broadcastLeaderboardUpdate(
  io: Server,
  data: {
    leaderboardType: string;
    period: string;
    entries: any[];
  }
): void {
  io.of('/analytics')
    .to(`leaderboard:${data.leaderboardType}:${data.period}`)
    .emit('analytics:leaderboard-update', {
      leaderboardType: data.leaderboardType,
      period: data.period,
      entries: data.entries,
      timestamp: new Date().toISOString(),
    });
}
