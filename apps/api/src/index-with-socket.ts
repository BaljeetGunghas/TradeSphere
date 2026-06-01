import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import http from 'http';
import { config } from './config/index.js';
import { connectDatabase } from './database/connection.js';
import { createLogger } from './utils/logger.js';
import { errorHandler } from './middleware/error.middleware.js';
import { swaggerSetup } from './utils/swagger.js';
import { createSocketServer } from './socket/socket.server.js';
import authRouter from './routes/auth.routes.js';
import rbacRouter from './routes/rbac.routes.js';
import userRouter from './routes/user.routes.js';
import providerRouter from './routes/provider.routes.js';
import clientRouter from './routes/client.routes.js';
import mappingRouter from './routes/provider-client-mapping.routes.js';
import subscriptionRouter from './routes/subscription.routes.js';
import notificationRouter from './routes/notification.routes.js';
import notificationTemplateRouter from './routes/notification-template.routes.js';
import notificationPreferenceRouter from './routes/notification-preference.routes.js';
import fileUploadRouter from './routes/file-upload.routes.js';
import marketDataRouter from './routes/market-data.routes.js';
import watchlistRouter from './routes/watchlist.routes.js';
import orderRouter from './routes/order.routes.js';
import executionRouter from './routes/execution.routes.js';
import positionRouter from './routes/position.routes.js';
import portfolioRouter from './routes/portfolio.routes.js';
import analyticsRouter from './routes/analytics.routes.js';
import benchmarkRouter from './routes/benchmark.routes.js';
import competitionRouter from './routes/competition.routes.js';
import learningRouter from './routes/learning.routes.js';
import aiRouter from './routes/ai.routes.js';

const app = express();
const httpServer = http.createServer(app);
const logger = createLogger('Server');

let socketServer: any;

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security
app.use(helmet());
app.use(cors({
  origin: config.cors.origins,
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ============================================================================
// SWAGGER DOCUMENTATION
// ============================================================================

swaggerSetup(app);

// ============================================================================
// ROUTES
// ============================================================================

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use(`${config.api.prefix}/auth`, authRouter);
app.use(`${config.api.prefix}/rbac`, rbacRouter);
app.use(`${config.api.prefix}/users`, userRouter);
app.use(`${config.api.prefix}/providers`, providerRouter);
app.use(`${config.api.prefix}/clients`, clientRouter);
app.use(`${config.api.prefix}/mappings`, mappingRouter);
app.use(`${config.api.prefix}/subscriptions`, subscriptionRouter);
app.use(`${config.api.prefix}/notifications`, notificationRouter);
app.use(`${config.api.prefix}/notification-templates`, notificationTemplateRouter);
app.use(`${config.api.prefix}/notification-preferences`, notificationPreferenceRouter);
app.use(`${config.api.prefix}/uploads`, fileUploadRouter);
app.use(`${config.api.prefix}/market`, marketDataRouter);
app.use(`${config.api.prefix}/watchlists`, watchlistRouter);
app.use(`${config.api.prefix}/orders`, orderRouter);
app.use(`${config.api.prefix}/executions`, executionRouter);
app.use(`${config.api.prefix}/positions`, positionRouter);
app.use(`${config.api.prefix}/portfolio`, portfolioRouter);
app.use(`${config.api.prefix}/analytics`, analyticsRouter);
app.use(`${config.api.prefix}/benchmarks`, benchmarkRouter);
app.use(`${config.api.prefix}/competitions`, competitionRouter);
app.use(`${config.api.prefix}/learning`, learningRouter);
app.use(`${config.api.prefix}/ai`, aiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

// Error handler
app.use(errorHandler);

// ============================================================================
// SERVER STARTUP
// ============================================================================

async function startServer() {
  try {
    // Connect to database
    await connectDatabase();
    logger.info('Database connected');

    // Initialize Socket.IO
    socketServer = createSocketServer(httpServer);
    await socketServer.initialize();
    logger.info('Socket.IO initialized');

    // Make Socket.IO available globally
    app.set('socketServer', socketServer);

    // Start listening
    const server = httpServer.listen(config.server.port, () => {
      logger.info(`Server running on port ${config.server.port}`);
      logger.info(`Environment: ${config.env}`);
      logger.info(`API URL: http://localhost:${config.server.port}${config.api.prefix}`);
      logger.info(`Swagger: http://localhost:${config.server.port}/api-docs`);
      logger.info(`WebSocket: ws://localhost:${config.server.port}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM received, shutting down gracefully');
      try {
        await socketServer.cleanup();
      } catch (error) {
        logger.error('Error during Socket.IO cleanup', error);
      }
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT received, shutting down gracefully');
      try {
        await socketServer.cleanup();
      } catch (error) {
        logger.error('Error during Socket.IO cleanup', error);
      }
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

startServer();

export default app;
export { httpServer };
