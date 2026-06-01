import { clsx, type ClassValue } from 'clsx';
import { format, formatDistance, isValid } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date, pattern = 'MMM dd, yyyy') {
  const d = typeof date === 'string' ? new Date(date) : date;
  return isValid(d) ? format(d, pattern) : '-';
}

export function formatDateTime(date: string | Date) {
  return formatDate(date, 'MMM dd, yyyy HH:mm');
}

export function formatRelativeDate(date: string | Date) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return isValid(d) ? formatDistance(d, new Date(), { addSuffix: true }) : '-';
}

export function formatCurrency(value: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(value);
}

export function formatNumber(value: number, decimals = 2) {
  return value.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(value: number, decimals = 2) {
  return `${formatNumber(value, decimals)}%`;
}

export function truncate(text: string, length = 50) {
  return text.length > length ? `${text.slice(0, length)}...` : text;
}

export function getPriceChangeColor(value: number): string {
  if (value > 0) return 'text-success-600 bg-success-50';
  if (value < 0) return 'text-danger-600 bg-danger-50';
  return 'text-gray-600 bg-gray-50';
}

export function getRiskProfileColor(profile: string): string {
  const colors: Record<string, string> = {
    conservative: 'text-green-600',
    moderate: 'text-blue-600',
    aggressive: 'text-red-600',
  };
  return colors[profile.toLowerCase()] || '';
}

export function getStatusBadgeColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900/30',
    inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-800',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900/30',
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30',
  };
  return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
}
