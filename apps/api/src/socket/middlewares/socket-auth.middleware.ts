import { Socket } from 'socket.io';
import { JWTService } from '../../utils/jwt.js';
import { createLogger } from '../../utils/logger.js';
import { AppError } from '@repo/types';

const logger = createLogger('SocketAuthMiddleware');

export function socketAuthMiddleware(socket: Socket, next: (err?: any) => void): void {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.substring(7);

    if (!token) {
      logger.warn('Socket connection without token', { socketId: socket.id });
      return next(new AppError('NO_TOKEN', 'Access token is missing', 401));
    }

    try {
      const payload = JWTService.verifyAccessToken(token);

      (socket as any).userId = payload.id;
      (socket as any).email = payload.email;
      (socket as any).role = payload.role;
      (socket as any).tenantId = payload.tenantId;
      (socket as any).sessionId = payload.sessionId;

      logger.info('Socket authenticated', {
        socketId: socket.id,
        userId: payload.id,
        tenantId: payload.tenantId,
      });

      next();
    } catch (error: any) {
      logger.warn('Socket token verification failed', {
        socketId: socket.id,
        error: error.message,
      });

      if (error.message === 'ACCESS_TOKEN_EXPIRED') {
        return next(new AppError('TOKEN_EXPIRED', 'Access token has expired', 401));
      }

      return next(new AppError('INVALID_TOKEN', 'Invalid access token', 401));
    }
  } catch (error) {
    logger.error('Socket auth middleware error', error);
    next(error);
  }
}

export function optionalSocketAuthMiddleware(socket: Socket, next: (err?: any) => void): void {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.substring(7);

    if (token) {
      try {
        const payload = JWTService.verifyAccessToken(token);

        (socket as any).userId = payload.id;
        (socket as any).email = payload.email;
        (socket as any).role = payload.role;
        (socket as any).tenantId = payload.tenantId;
        (socket as any).sessionId = payload.sessionId;
      } catch (error) {
        logger.warn('Optional socket auth failed, continuing as anonymous', {
          socketId: socket.id,
        });
      }
    }

    next();
  } catch (error) {
    logger.error('Optional socket auth middleware error', error);
    next(error);
  }
}
