import { Socket } from 'socket.io';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('SocketErrorMiddleware');

export function socketErrorHandler(socket: Socket, next: (err?: any) => void): void {
  socket.on('error', (error: any) => {
    logger.error('Socket error', {
      socketId: socket.id,
      error: error.message,
      stack: error.stack,
    });
  });

  next();
}

export function emitSocketError(socket: Socket, code: string, message: string, statusCode: number = 400): void {
  socket.emit('error', {
    code,
    message,
    statusCode,
    timestamp: new Date().toISOString(),
  });

  logger.warn('Socket error emitted', {
    socketId: socket.id,
    code,
    message,
  });
}
