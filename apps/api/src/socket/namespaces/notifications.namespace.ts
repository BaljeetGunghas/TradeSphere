import { Server, Socket, Namespace } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import { checkSocketTenantAccess } from '../middlewares/socket-rbac.middleware.js';

const logger = createLogger('NotificationsNamespace');

export function setupNotificationsNamespace(io: Server): Namespace {
  const namespace = io.of('/notifications');

  namespace.on('connection', (socket: Socket) => {
    logger.info('Client connected to /notifications namespace', { socketId: socket.id });

    const userId = (socket as any).userId;
    const tenantId = (socket as any).tenantId;

    if (userId) {
      socket.join(`user:${userId}`);
      socket.join(`tenant:${tenantId}`);
      logger.info('Client joined notification rooms', {
        socketId: socket.id,
        userId,
        tenantId,
      });
    }

    socket.on('subscribe:user-notifications', (callback) => {
      try {
        socket.join(`notifications:${userId}`);
        callback({ success: true });
        logger.info('Client subscribed to user notifications', { socketId: socket.id });
      } catch (error) {
        logger.error('Error subscribing to notifications', error);
        callback({ success: false, error: 'Failed to subscribe' });
      }
    });

    socket.on('subscribe:tenant-notifications', (callback) => {
      try {
        const role = (socket as any).role;

        if (!['ADMIN', 'SUPER_ADMIN'].includes(role)) {
          return callback({
            success: false,
            error: 'Insufficient permissions',
          });
        }

        socket.join(`tenant-notifications:${tenantId}`);
        callback({ success: true });
        logger.info('Client subscribed to tenant notifications', { socketId: socket.id });
      } catch (error) {
        logger.error('Error subscribing to tenant notifications', error);
        callback({ success: false, error: 'Failed to subscribe' });
      }
    });

    socket.on('mark-as-read', async (data: { notificationId: string }, callback) => {
      try {
        socket.emit('notification:read', {
          notificationId: data.notificationId,
          timestamp: new Date().toISOString(),
        });

        callback({ success: true });
        logger.info('Notification marked as read', { socketId: socket.id });
      } catch (error) {
        logger.error('Error marking notification as read', error);
        callback({ success: false, error: 'Failed to mark as read' });
      }
    });

    socket.on('disconnect', () => {
      logger.info('Client disconnected from /notifications namespace', { socketId: socket.id });
    });
  });

  return namespace;
}

export function broadcastNotification(
  io: Server,
  data: {
    userId?: string;
    tenantId?: string;
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
  }
): void {
  if (data.userId) {
    io.of('/notifications').to(`user:${data.userId}`).emit('notification:new', {
      type: data.type,
      title: data.title,
      message: data.message,
      data: data.data,
      timestamp: new Date().toISOString(),
    });
  } else if (data.tenantId) {
    io.of('/notifications').to(`tenant:${data.tenantId}`).emit('notification:new', {
      type: data.type,
      title: data.title,
      message: data.message,
      data: data.data,
      timestamp: new Date().toISOString(),
    });
  }
}

export function broadcastTenantNotification(
  io: Server,
  tenantId: string,
  data: {
    type: string;
    title: string;
    message: string;
    data?: Record<string, any>;
  }
): void {
  io.of('/notifications').to(`tenant-notifications:${tenantId}`).emit('notification:new', {
    type: data.type,
    title: data.title,
    message: data.message,
    data: data.data,
    timestamp: new Date().toISOString(),
  });
}
