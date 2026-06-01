import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/client';
import { ERROR_MESSAGES } from '@/constants/api';

export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public details?: Record<string, unknown>,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function isAxiosError(error: unknown): error is AxiosError {
  return error instanceof AxiosError;
}

export function handleApiError(error: unknown): AppError {
  if (isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;
    const statusCode = error.response?.status;

    if (statusCode === 401) {
      return new AppError('UNAUTHORIZED', ERROR_MESSAGES.UNAUTHORIZED, undefined, 401);
    }

    if (statusCode === 403) {
      return new AppError('FORBIDDEN', ERROR_MESSAGES.FORBIDDEN, undefined, 403);
    }

    if (statusCode === 404) {
      return new AppError('NOT_FOUND', ERROR_MESSAGES.NOT_FOUND, undefined, 404);
    }

    if (statusCode === 422) {
      return new AppError(
        'VALIDATION_ERROR',
        data?.message || 'Validation error',
        data?.details,
        422
      );
    }

    if (statusCode && statusCode >= 500) {
      return new AppError('SERVER_ERROR', ERROR_MESSAGES.SERVER_ERROR, undefined, statusCode);
    }

    if (error.code === 'ECONNABORTED') {
      return new AppError('TIMEOUT', ERROR_MESSAGES.TIMEOUT, undefined, 408);
    }

    if (error.code === 'ERR_NETWORK') {
      return new AppError('NETWORK_ERROR', ERROR_MESSAGES.NETWORK_ERROR, undefined, 0);
    }

    return new AppError(
      data?.code || 'API_ERROR',
      data?.message || error.message,
      data?.details,
      statusCode
    );
  }

  if (error instanceof Error) {
    return new AppError('UNKNOWN_ERROR', error.message);
  }

  return new AppError('UNKNOWN_ERROR', 'An unknown error occurred');
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function getErrorMessage(error: unknown): string {
  if (isAppError(error)) {
    return error.message;
  }
  if (isAxiosError(error)) {
    return error.response?.data?.message || error.message || ERROR_MESSAGES.NETWORK_ERROR;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return ERROR_MESSAGES.SERVER_ERROR;
}
