import { Server, Socket, Namespace } from 'socket.io';
import { createLogger } from '../../utils/logger.js';
import GeneratedReportRepository from '../../database/repositories/GeneratedReportRepository.js';
import ReportJobRepository from '../../database/repositories/ReportJobRepository.js';
import { checkSocketRole, checkSocketTenantAccess } from '../middlewares/socket-rbac.middleware.js';

const logger = createLogger('ReportingNamespace');

export function setupReportingNamespace(io: Server): Namespace {
  const namespace = io.of('/reporting');

  namespace.on('connection', (socket: Socket) => {
    logger.info('Client connected to /reporting namespace', { socketId: socket.id });

    socket.on('subscribe:report-generation', async (data: { reportId: string }) => {
      try {
        const tenantId = (socket as any).tenantId;

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const report = await GeneratedReportRepository.findById(data.reportId, tenantId);

        if (!report) {
          return socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Report not found',
          });
        }

        const room = `report:${data.reportId}`;
        socket.join(room);

        socket.emit('reporting:subscribed', {
          reportId: data.reportId,
          status: report.status,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to report generation', {
          socketId: socket.id,
          reportId: data.reportId,
        });
      } catch (error) {
        logger.error('Error subscribing to report generation', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe',
        });
      }
    });

    socket.on('unsubscribe:report-generation', (data: { reportId: string }) => {
      try {
        const room = `report:${data.reportId}`;
        socket.leave(room);

        logger.info('Client unsubscribed from report generation', {
          socketId: socket.id,
          reportId: data.reportId,
        });
      } catch (error) {
        logger.error('Error unsubscribing from report', error);
      }
    });

    socket.on('subscribe:job-progress', async (data: { jobId: string }) => {
      try {
        const tenantId = (socket as any).tenantId;
        const role = (socket as any).role;

        if (!['ADMIN', 'SUPER_ADMIN', 'SERVICE_PROVIDER'].includes(role)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        if (!checkSocketTenantAccess(socket, tenantId)) {
          return socket.emit('error', {
            code: 'FORBIDDEN',
            message: 'Access denied',
          });
        }

        const job = await ReportJobRepository.findById(data.jobId, tenantId);

        if (!job) {
          return socket.emit('error', {
            code: 'NOT_FOUND',
            message: 'Job not found',
          });
        }

        const room = `job:${data.jobId}`;
        socket.join(room);

        socket.emit('reporting:job-subscribed', {
          jobId: data.jobId,
          status: job.status,
          progress: 0,
          timestamp: new Date().toISOString(),
        });

        logger.info('Client subscribed to job progress', {
          socketId: socket.id,
          jobId: data.jobId,
        });
      } catch (error) {
        logger.error('Error subscribing to job progress', error);
        socket.emit('error', {
          code: 'SUBSCRIPTION_ERROR',
          message: 'Failed to subscribe',
        });
      }
    });

    socket.on('unsubscribe:job-progress', (data: { jobId: string }) => {
      try {
        const room = `job:${data.jobId}`;
        socket.leave(room);

        logger.info('Client unsubscribed from job progress', {
          socketId: socket.id,
          jobId: data.jobId,
        });
      } catch (error) {
        logger.error('Error unsubscribing from job', error);
      }
    });

    socket.on('get:report-status', async (data: { reportId: string }, callback) => {
      try {
        const tenantId = (socket as any).tenantId;

        const report = await GeneratedReportRepository.findById(data.reportId, tenantId);

        if (!report) {
          return callback({
            success: false,
            error: 'Report not found',
          });
        }

        callback({
          success: true,
          data: {
            reportId: data.reportId,
            status: report.status,
            progress: report.status === 'COMPLETED' ? 100 : 50,
            fileSize: report.fileSize,
            timestamp: new Date().toISOString(),
          },
        });
      } catch (error) {
        logger.error('Error fetching report status', error);
        callback({
          success: false,
          error: 'Failed to fetch status',
        });
      }
    });

    socket.on('disconnect', () => {
      logger.info('Client disconnected from /reporting namespace', { socketId: socket.id });
    });
  });

  return namespace;
}

export function broadcastReportProgress(
  io: Server,
  data: {
    reportId: string;
    status: string;
    progress: number;
    message?: string;
  }
): void {
  io.of('/reporting')
    .to(`report:${data.reportId}`)
    .emit('reporting:progress', {
      reportId: data.reportId,
      status: data.status,
      progress: data.progress,
      message: data.message,
      timestamp: new Date().toISOString(),
    });
}

export function broadcastJobProgress(
  io: Server,
  data: {
    jobId: string;
    status: string;
    progress: number;
    message?: string;
  }
): void {
  io.of('/reporting')
    .to(`job:${data.jobId}`)
    .emit('reporting:job-progress', {
      jobId: data.jobId,
      status: data.status,
      progress: data.progress,
      message: data.message,
      timestamp: new Date().toISOString(),
    });
}

export function broadcastReportCompletion(
  io: Server,
  data: {
    reportId: string;
    storageUrl: string;
    fileSize: number;
  }
): void {
  io.of('/reporting')
    .to(`report:${data.reportId}`)
    .emit('reporting:completed', {
      reportId: data.reportId,
      storageUrl: data.storageUrl,
      fileSize: data.fileSize,
      timestamp: new Date().toISOString(),
    });
}
