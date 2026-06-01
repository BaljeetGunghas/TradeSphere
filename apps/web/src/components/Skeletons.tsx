'use client';

import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
      <div className="space-y-3">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-4 animate-pulse">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden animate-pulse">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex gap-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="p-4 border-b border-gray-200 dark:border-gray-700 flex gap-4">
          <div className="h-4 bg-gray-100 dark:bg-gray-700/50 rounded flex-1"></div>
          <div className="h-4 bg-gray-100 dark:bg-gray-700/50 rounded flex-1"></div>
          <div className="h-4 bg-gray-100 dark:bg-gray-700/50 rounded flex-1"></div>
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
      <div className="space-y-4">
        <div className="flex items-end gap-2">
          <div className="h-20 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-16 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-24 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse">
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-100 dark:bg-gray-700/50 rounded w-1/3"></div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <MetricCardSkeleton key={i} />
        ))}
      </div>
      <ChartSkeleton />
      <TableSkeleton rows={7} />
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 animate-pulse space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i}>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2"></div>
          <div className="h-10 bg-gray-100 dark:bg-gray-700/50 rounded"></div>
        </div>
      ))}
      <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded mt-6"></div>
    </div>
  );
}
