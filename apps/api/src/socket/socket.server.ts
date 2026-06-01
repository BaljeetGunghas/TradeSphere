import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import redis from 'redis';
import { config } from '../config/index.js';
import { createLogger } from '../utils/logger.js';
import { socketAuthMiddleware } from './middlewares/socket-auth.middleware.js';
import { socketErrorHandler } from './middlewares/socket-error.middleware.js';
import { setupNamespaces } from './namespaces/index.js';

const logger = createLogger('SocketServer');

export class SocketServer {
  private io: SocketIOServer;
  private pubClient: redis.RedisClient;
  private subClient: redis.RedisClient;

  constructor(httpServer: HTTPServer) {
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: config.cors.origins,
        credentials: true,
        methods: ['GET', 'POST'],
      },
      transports: ['websocket', 'polling'],
      connectionStateRecovery: {
        maxDisconnectionDuration: 2 * 60 * 1000,
        skipMiddlewares: true,
      },
      maxHttpBufferSize: 1e7,
      pingInterval: 25000,
      pingTimeout: 20000,
      upgradeTimeout: 10000,
    });

    this.pubClient = redis.createClient({ url: config.redis.url });
    this.subClient = this.pubClient.duplicate();
  }

  async initialize(): Promise<void> {
    try {
      await Promise.all([
        this.pubClient.connect(),
        this.subClient.connect(),
      ]);

      logger.info('Redis clients connected');

      await this.io.adapter(
        createAdapter(this.pubClient, this.subClient, {
          key: 'tradesphere:socket.io',
        })
      );

      logger.info('Redis adapter configured');

      this.configureMiddleware();
      this.configureEventHandlers();
      setupNamespaces(this.io);

      logger.info('Socket.IO server initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Socket.IO server', error);
      throw error;
    }
  }

  private configureMiddleware(): void {
    this.io.use((socket, next) => {
      socketAuthMiddleware(socket, next);
    });

    this.io.use((socket, next) => {
      socketErrorHandler(socket, next);
    });
  }

  private configureEventHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      logger.info(`Client connected: ${socket.id}`, {
        userId: (socket as any).userId,
        tenantId: (socket as any).tenantId,
      });

      socket.on('disconnect', () => {
        logger.info(`Client disconnected: ${socket.id}`, {
          userId: (socket as any).userId,
          tenantId: (socket as any).tenantId,
        });
      });

      socket.on('error', (error: any) => {
        logger.error(`Socket error: ${socket.id}`, error);
      });
    });
  }

  getIO(): SocketIOServer {
    return this.io;
  }

  async broadcast(event: string, data: any): Promise<void> {
    this.io.emit(event, data);
  }

  async broadcastToRoom(room: string, event: string, data: any): Promise<void> {
    this.io.to(room).emit(event, data);
  }

  async broadcastToNamespace(namespace: string, event: string, data: any): Promise<void> {
    this.io.of(namespace).emit(event, data);
  }

  async broadcastToUser(userId: string, event: string, data: any): Promise<void> {
    this.io.to(userId).emit(event, data);
  }

  async broadcastToTenant(tenantId: string, event: string, data: any): Promise<void> {
    this.io.to(`tenant:${tenantId}`).emit(event, data);
  }

  async cleanup(): Promise<void> {
    try {
      await this.pubClient.quit();
      await this.subClient.quit();
      this.io.close();
      logger.info('Socket.IO server cleaned up');
    } catch (error) {
      logger.error('Error during cleanup', error);
    }
  }
}

export function createSocketServer(httpServer: HTTPServer): SocketServer {
  return new SocketServer(httpServer);
}
