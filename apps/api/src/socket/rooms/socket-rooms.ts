import { Server, Socket } from 'socket.io';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('SocketRooms');

export class SocketRooms {
  static readonly ROOM_PREFIXES = {
    USER: 'user:',
    TENANT: 'tenant:',
    PORTFOLIO: 'portfolio:',
    ORDERS: 'orders:',
    MARKET: 'market:',
    LEADERBOARD: 'leaderboard:',
    COMPETITION: 'competition:',
    NOTIFICATIONS: 'notifications:',
    ANALYTICS: 'analytics:',
    REPORTING: 'reporting:',
    JOB: 'job:',
    REPORT: 'report:',
  };

  static getUserRoom(userId: string): string {
    return `${this.ROOM_PREFIXES.USER}${userId}`;
  }

  static getTenantRoom(tenantId: string): string {
    return `${this.ROOM_PREFIXES.TENANT}${tenantId}`;
  }

  static getPortfolioRoom(portfolioId: string): string {
    return `${this.ROOM_PREFIXES.PORTFOLIO}${portfolioId}`;
  }

  static getOrdersRoom(clientId: string): string {
    return `${this.ROOM_PREFIXES.ORDERS}${clientId}`;
  }

  static getMarketRoom(exchange: string, symbol: string): string {
    return `${this.ROOM_PREFIXES.MARKET}${exchange}:${symbol}`;
  }

  static getLeaderboardRoom(type: string, period: string): string {
    return `${this.ROOM_PREFIXES.LEADERBOARD}${type}:${period}`;
  }

  static getCompetitionRoom(competitionId: string): string {
    return `${this.ROOM_PREFIXES.COMPETITION}${competitionId}`;
  }

  static getNotificationsRoom(userId: string): string {
    return `${this.ROOM_PREFIXES.NOTIFICATIONS}${userId}`;
  }

  static getAnalyticsRoom(portfolioId: string): string {
    return `${this.ROOM_PREFIXES.ANALYTICS}portfolio:${portfolioId}`;
  }

  static getReportingRoom(reportId: string): string {
    return `${this.ROOM_PREFIXES.REPORTING}${reportId}`;
  }

  static getJobRoom(jobId: string): string {
    return `${this.ROOM_PREFIXES.JOB}${jobId}`;
  }

  static joinUserRoom(socket: Socket, userId: string): void {
    const room = this.getUserRoom(userId);
    socket.join(room);
    logger.debug('Socket joined user room', { socketId: socket.id, room });
  }

  static leaveUserRoom(socket: Socket, userId: string): void {
    const room = this.getUserRoom(userId);
    socket.leave(room);
    logger.debug('Socket left user room', { socketId: socket.id, room });
  }

  static joinTenantRoom(socket: Socket, tenantId: string): void {
    const room = this.getTenantRoom(tenantId);
    socket.join(room);
    logger.debug('Socket joined tenant room', { socketId: socket.id, room });
  }

  static leaveTenantRoom(socket: Socket, tenantId: string): void {
    const room = this.getTenantRoom(tenantId);
    socket.leave(room);
    logger.debug('Socket left tenant room', { socketId: socket.id, room });
  }

  static joinPortfolioRoom(socket: Socket, portfolioId: string): void {
    const room = this.getPortfolioRoom(portfolioId);
    socket.join(room);
    logger.debug('Socket joined portfolio room', { socketId: socket.id, room });
  }

  static leavePortfolioRoom(socket: Socket, portfolioId: string): void {
    const room = this.getPortfolioRoom(portfolioId);
    socket.leave(room);
    logger.debug('Socket left portfolio room', { socketId: socket.id, room });
  }

  static joinOrdersRoom(socket: Socket, clientId: string): void {
    const room = this.getOrdersRoom(clientId);
    socket.join(room);
    logger.debug('Socket joined orders room', { socketId: socket.id, room });
  }

  static leaveOrdersRoom(socket: Socket, clientId: string): void {
    const room = this.getOrdersRoom(clientId);
    socket.leave(room);
    logger.debug('Socket left orders room', { socketId: socket.id, room });
  }

  static joinMarketRoom(socket: Socket, exchange: string, symbol: string): void {
    const room = this.getMarketRoom(exchange, symbol);
    socket.join(room);
    logger.debug('Socket joined market room', { socketId: socket.id, room });
  }

  static leaveMarketRoom(socket: Socket, exchange: string, symbol: string): void {
    const room = this.getMarketRoom(exchange, symbol);
    socket.leave(room);
    logger.debug('Socket left market room', { socketId: socket.id, room });
  }

  static joinLeaderboardRoom(socket: Socket, type: string, period: string): void {
    const room = this.getLeaderboardRoom(type, period);
    socket.join(room);
    logger.debug('Socket joined leaderboard room', { socketId: socket.id, room });
  }

  static leaveLeaderboardRoom(socket: Socket, type: string, period: string): void {
    const room = this.getLeaderboardRoom(type, period);
    socket.leave(room);
    logger.debug('Socket left leaderboard room', { socketId: socket.id, room });
  }

  static joinCompetitionRoom(socket: Socket, competitionId: string): void {
    const room = this.getCompetitionRoom(competitionId);
    socket.join(room);
    logger.debug('Socket joined competition room', { socketId: socket.id, room });
  }

  static leaveCompetitionRoom(socket: Socket, competitionId: string): void {
    const room = this.getCompetitionRoom(competitionId);
    socket.leave(room);
    logger.debug('Socket left competition room', { socketId: socket.id, room });
  }

  static joinNotificationsRoom(socket: Socket, userId: string): void {
    const room = this.getNotificationsRoom(userId);
    socket.join(room);
    logger.debug('Socket joined notifications room', { socketId: socket.id, room });
  }

  static leaveNotificationsRoom(socket: Socket, userId: string): void {
    const room = this.getNotificationsRoom(userId);
    socket.leave(room);
    logger.debug('Socket left notifications room', { socketId: socket.id, room });
  }

  static joinAnalyticsRoom(socket: Socket, portfolioId: string): void {
    const room = this.getAnalyticsRoom(portfolioId);
    socket.join(room);
    logger.debug('Socket joined analytics room', { socketId: socket.id, room });
  }

  static leaveAnalyticsRoom(socket: Socket, portfolioId: string): void {
    const room = this.getAnalyticsRoom(portfolioId);
    socket.leave(room);
    logger.debug('Socket left analytics room', { socketId: socket.id, room });
  }

  static joinReportingRoom(socket: Socket, reportId: string): void {
    const room = this.getReportingRoom(reportId);
    socket.join(room);
    logger.debug('Socket joined reporting room', { socketId: socket.id, room });
  }

  static leaveReportingRoom(socket: Socket, reportId: string): void {
    const room = this.getReportingRoom(reportId);
    socket.leave(room);
    logger.debug('Socket left reporting room', { socketId: socket.id, room });
  }

  static joinJobRoom(socket: Socket, jobId: string): void {
    const room = this.getJobRoom(jobId);
    socket.join(room);
    logger.debug('Socket joined job room', { socketId: socket.id, room });
  }

  static leaveJobRoom(socket: Socket, jobId: string): void {
    const room = this.getJobRoom(jobId);
    socket.leave(room);
    logger.debug('Socket left job room', { socketId: socket.id, room });
  }

  static broadcastToRoom(io: Server, room: string, event: string, data: any): void {
    io.to(room).emit(event, data);
    logger.debug('Broadcast to room', { room, event });
  }

  static broadcastToNamespace(io: Server, namespace: string, room: string, event: string, data: any): void {
    io.of(namespace).to(room).emit(event, data);
    logger.debug('Broadcast to namespace room', { namespace, room, event });
  }
}
