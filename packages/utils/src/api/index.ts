/**
 * API Utilities
 */

import type { ApiResponse, AppError } from '@repo/types';

/**
 * Create success response
 */
export function createSuccessResponse<T>(
  data: T,
  meta?: Record<string, any>
): ApiResponse<T> {
  return {
    success: true,
    data,
    meta,
  };
}

/**
 * Create error response
 */
export function createErrorResponse(error: AppError | Error): ApiResponse {
  if (error instanceof Error && 'code' in error && 'statusCode' in error) {
    const appError = error as AppError;
    return {
      success: false,
      error: {
        code: appError.code,
        message: appError.message,
        details: appError.details,
      },
    };
  }

  return {
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: error.message || 'An unexpected error occurred',
    },
  };
}

/**
 * Parse query parameters
 */
export function parseQueryParams(query: Record<string, any>) {
  return {
    page: parseInt(query.page) || 1,
    limit: Math.min(parseInt(query.limit) || 20, 100),
    search: query.search?.toString().trim(),
    sortBy: query.sortBy?.toString(),
    sortOrder: query.sortOrder?.toString() === 'asc' ? 1 : -1,
    filters: Object.entries(query)
      .filter(([key]) => !['page', 'limit', 'search', 'sortBy', 'sortOrder'].includes(key))
      .reduce(
        (acc, [key, value]) => {
          acc[key] = value;
          return acc;
        },
        {} as Record<string, any>
      ),
  };
}

/**
 * Build pagination meta
 */
export function buildPaginationMeta(
  page: number,
  limit: number,
  total: number
) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

/**
 * Format API error
 */
export function formatApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unknown error occurred';
}
