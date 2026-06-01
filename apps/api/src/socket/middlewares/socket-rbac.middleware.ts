import { Socket } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import { emitSocketError } from './socket-error.middleware.js';

const logger = createLogger('SocketRBACMiddleware');

type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'SERVICE_PROVIDER' | 'CLIENT' | 'SUPPORT' | 'SUB_ADMIN';

export function checkSocketRole(allowedRoles: UserRole[]) {
  return (socket: Socket, next: (err?: any) => void) => {
    const userRole = (socket as any).role as UserRole;

    if (!userRole) {
      logger.warn('Socket role check failed: user not authenticated', {
        socketId: socket.id,
      });
      return emitSocketError(socket, 'UNAUTHORIZED', 'User not authenticated', 401);
    }

    if (!allowedRoles.includes(userRole)) {
      logger.warn('Socket role check failed: insufficient permissions', {
        socketId: socket.id,
        userRole,
        allowedRoles,
      });
      return emitSocketError(socket, 'FORBIDDEN', 'Insufficient permissions', 403);
    }

    next();
  };
}

export function checkSocketTenantAccess(socket: Socket, targetTenantId: string): boolean {
  const userTenantId = (socket as any).tenantId;

  if (!userTenantId || userTenantId !== targetTenantId) {
    logger.warn('Socket tenant access check failed', {
      socketId: socket.id,
      userTenantId,
      targetTenantId,
    });
    return false;
  }

  return true;
}

export function checkSocketOwnership(socket: Socket, resourceOwnerId: string): boolean {
  const userId = (socket as any).userId;

  if (!userId || userId !== resourceOwnerId) {
    logger.warn('Socket ownership check failed', {
      socketId: socket.id,
      userId,
      resourceOwnerId,
    });
    return false;
  }

  return true;
}
