/**
 * Error Handling Middleware
 */

import type { Request, Response, NextFunction } from 'express';
import type { AppError, ApiResponse } from '@repo/types';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('ErrorHandler');

export function errorHandler(
  error: Error | AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Determine status code and response
  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred';
  let details: Record<string, any> | undefined;

  if (error instanceof Error && 'code' in error && 'statusCode' in error) {
    const appError = error as AppError;
    statusCode = appError.statusCode;
    code = appError.code;
    message = appError.message;
    details = appError.details;
  } else if (error instanceof SyntaxError && 'body' in error) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Invalid JSON in request body';
  } else {
    message = error.message || 'An unexpected error occurred';
  }

  // Log the error
  const logContext = {
    method: req.method,
    path: req.path,
    statusCode,
    userId: (req as any).user?.id,
    userAgent: req.get('user-agent'),
  };

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.path} - ${statusCode}`, error, logContext);
  } else {
    logger.warn(`${req.method} ${req.path} - ${statusCode}`, logContext);
  }

  // Send response
  const response: ApiResponse = {
    success: false,
    error: {
      code,
      message,
      details,
    },
  };

  res.status(statusCode).json(response);
}

/**
 * Async handler wrapper
 */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Not found handler
 */
export function notFoundHandler(req: Request, res: Response): void {
  const response: ApiResponse = {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  };
  res.status(404).json(response);
}
