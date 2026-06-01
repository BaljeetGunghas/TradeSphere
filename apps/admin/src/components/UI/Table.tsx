import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children: React.ReactNode;
}

export function Table({ children, className, ...props }: TableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
      <table
        className={cn(
          'w-full text-sm text-gray-900 dark:text-gray-100 border-collapse',
          className
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

interface TableHeadProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode;
}

export function TableHead({ children, className, ...props }: TableHeadProps) {
  return (
    <thead
      className={cn(
        'bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800',
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode;
}

export function TableBody({ children, className, ...props }: TableBodyProps) {
  return (
    <tbody className={cn('divide-y divide-gray-200 dark:divide-gray-800', className)} {...props}>
      {children}
    </tbody>
  );
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode;
  hover?: boolean;
}

export function TableRow({ children, hover = true, className, ...props }: TableRowProps) {
  return (
    <tr
      className={cn(
        'bg-white dark:bg-gray-950',
        hover && 'hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors',
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}

interface TableHeaderCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
  sortable?: boolean;
  sorted?: 'asc' | 'desc' | null;
  onSort?: () => void;
}

export function TableHeaderCell({
  children,
  sortable = false,
  sorted = null,
  onSort,
  className,
  ...props
}: TableHeaderCellProps) {
  return (
    <th
      className={cn(
        'px-6 py-3 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide',
        sortable && 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800',
        className
      )}
      onClick={sortable ? onSort : undefined}
      {...props}
    >
      <div className="flex items-center gap-2">
        {children}
        {sortable && sorted === null && <ChevronUp size={16} className="opacity-30" />}
        {sortable && sorted === 'asc' && <ChevronUp size={16} />}
        {sortable && sorted === 'desc' && <ChevronDown size={16} />}
      </div>
    </th>
  );
}

interface TableCellProps extends React.HTMLAttributes<HTMLTableCellElement> {
  children: React.ReactNode;
}

export function TableCell({ children, className, ...props }: TableCellProps) {
  return (
    <td className={cn('px-6 py-4', className)} {...props}>
      {children}
    </td>
  );
}
