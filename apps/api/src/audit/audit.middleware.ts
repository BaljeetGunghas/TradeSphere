import { Request, Response, NextFunction } from 'express';
import { createLogger } from '../utils/logger.js';
import AuditLogRepository from '../database/repositories/AuditLogRepository.js';
import { v4 as uuidv4 } from 'uuid';

const logger = createLogger('AuditMiddleware');

interface AuditContext {
  startTime: number;
  originalBody: any;
  originalQuery: any;
}

export function auditMiddleware(req: Request, res: Response, next: NextFunction): void {
  const auditContext: AuditContext = {
    startTime: Date.now(),
    originalBody: { ...req.body },
    originalQuery: { ...req.query },
  };

  (req as any).auditContext = auditContext;

  const originalSend = res.send;
  res.send = function (data: any) {
    const responseTime = Date.now() - auditContext.startTime;
    const userId = (req as any).user?.id;
    const tenantId = (req as any).user?.tenantId;

    if (userId && tenantId && shouldAudit(req.method, req.path)) {
      recordAudit({
        userId,
        userEmail: (req as any).user?.email,
        userRole: (req as any).user?.role,
        action: getAction(req.method),
        resourceType: getResourceType(req.path),
        resourceId: getResourceId(req.path, req.params),
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        method: req.method,
        endpoint: req.path,
        requestBody: filterSensitiveData(auditContext.originalBody),
        status: res.statusCode,
        statusCode: res.statusCode,
        responseTime,
        severity: getSeverity(req.method, res.statusCode),
        tenantId,
      }).catch(err => logger.error('Failed to record audit', err));
    }

    return originalSend.call(this, data);
  };

  next();
}

function shouldAudit(method: string, path: string): boolean {
  const excludePaths = ['/health', '/api-docs', '/swagger'];
  const readOnlyMethods = method === 'GET';

  if (excludePaths.some(p => path.includes(p))) {
    return false;
  }

  return !readOnlyMethods || path.includes('export') || path.includes('download');
}

function getAction(method: string): string {
  const actionMap: Record<string, string> = {
    GET: 'READ',
    POST: 'CREATE',
    PUT: 'UPDATE',
    PATCH: 'UPDATE',
    DELETE: 'DELETE',
  };
  return actionMap[method] || 'SYSTEM_EVENT';
}

function getResourceType(path: string): string {
  const segments = path.split('/');
  const resourceSegment = segments[segments.length - 1] || segments[segments.length - 2];

  const typeMap: Record<string, string> = {
    users: 'USER',
    portfolios: 'PORTFOLIO',
    orders: 'ORDER',
    trades: 'TRADE',
    positions: 'POSITION',
    holdings: 'HOLDING',
    competitions: 'COMPETITION',
    courses: 'COURSE',
    reports: 'REPORT',
    subscriptions: 'SUBSCRIPTION',
  };

  for (const [key, value] of Object.entries(typeMap)) {
    if (path.includes(key)) {
      return value;
    }
  }

  return 'SYSTEM';
}

function getResourceId(path: string, params: Record<string, string>): string {
  return params.id || params.userId || params.portfolioId || path;
}

function getSeverity(method: string, statusCode: number): 'INFO' | 'WARNING' | 'CRITICAL' {
  if (statusCode >= 500) {
    return 'CRITICAL';
  }
  if (statusCode >= 400 || method === 'DELETE') {
    return 'WARNING';
  }
  return 'INFO';
}

function filterSensitiveData(data: any): any {
  if (!data) return data;

  const sensitiveKeys = ['password', 'token', 'secret', 'key', 'pin', 'ssn', 'aadhar'];
  const filtered = { ...data };

  for (const key of sensitiveKeys) {
    if (key in filtered) {
      filtered[key] = '***REDACTED***';
    }
  }

  return filtered;
}

async function recordAudit(auditData: Record<string, any>): Promise<void> {
  try {
    await AuditLogRepository.create({
      _id: uuidv4(),
      ...auditData,
      status: auditData.statusCode >= 400 ? 'FAILED' : 'SUCCESS',
      errorMessage: auditData.statusCode >= 400 ? 'HTTP Error' : undefined,
    });
  } catch (error) {
    logger.error('Failed to record audit', error);
  }
}
