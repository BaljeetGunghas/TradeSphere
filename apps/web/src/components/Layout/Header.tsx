'use client';

import React from 'react';
import { Search, Settings } from 'lucide-react';
import { RealtimeNotificationBell } from '@/components/Realtime';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  onSearch?: (query: string) => void;
}

export function Header({ title, subtitle, action, onSearch }: HeaderProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(searchQuery);
  };

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="h-16 flex items-center justify-between px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:gap-6 flex-1 min-w-0">
          <div className="min-w-0">
            {title && (
              <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{title}</h1>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 lg:gap-6">
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 w-64"
          >
            <Search size={18} className="text-gray-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-sm outline-none w-full text-gray-900 dark:text-white placeholder-gray-500"
              aria-label="Search"
            />
          </form>

          <RealtimeNotificationBell />

          <button
            className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Settings"
          >
            <Settings size={20} />
          </button>

          {action && action}
        </div>
      </div>
    </header>
  );
}
