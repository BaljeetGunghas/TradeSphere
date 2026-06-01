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
  return formatDate(date, 'MMM dd, yyyy HH:mm:ss');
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

export function isValidEmail(email: string) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    inactive: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
    approved: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    completed: 'bg-green-100 text-green-800',
    in_progress: 'bg-blue-100 text-blue-800',
  };
  return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
}

export function getStatusBadge(status: string): string {
  const badges: Record<string, string> = {
    active: 'Active',
    pending: 'Pending',
    inactive: 'Inactive',
    rejected: 'Rejected',
    approved: 'Approved',
    failed: 'Failed',
    completed: 'Completed',
    in_progress: 'In Progress',
  };
  return badges[status.toLowerCase()] || status;
}
