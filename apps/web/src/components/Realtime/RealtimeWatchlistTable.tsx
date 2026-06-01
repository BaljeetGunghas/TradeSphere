'use client';

import React from 'react';
import { Eye, TrendingUp, TrendingDown } from 'lucide-react';
import { useRealtimeWatchlist } from '@/hooks/realtime';
import { useSocket } from '@/context/SocketContext';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { formatCurrency, formatPercent, cn } from '@/lib/utils';

interface RealtimeWatchlistTableProps {
  watchlistId: string | null;
}

export function RealtimeWatchlistTable({ watchlistId }: RealtimeWatchlistTableProps) {
  const { items, getPrice, getPriceChange } = useRealtimeWatchlist(watchlistId);
  const { isConnected } = useSocket();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye size={18} />
          Watchlist
          {isConnected && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>}
        </CardTitle>
      </CardHeader>
      <CardBody>
        {items.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              {isConnected ? 'No items in watchlist' : 'Connecting to real-time updates...'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                    Symbol
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                    Exchange
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                    Price
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                    Change
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                    Bid/Ask
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {items.map((item) => {
                  const price = getPrice(item.symbol);
                  const priceChange = getPriceChange(item.symbol);

                  return (
                    <tr
                      key={item.symbol}
                      className={cn(
                        'hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors',
                        price?.isNew && 'bg-primary-50 dark:bg-primary-900/10'
                      )}
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        {item.symbol}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                        {item.exchange}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-900 dark:text-white font-semibold">
                        {price ? formatCurrency(price.price) : '-'}
                      </td>
                      <td
                        className={cn(
                          'px-4 py-3 text-right font-semibold',
                          priceChange?.isPositive
                            ? 'text-success-600 dark:text-success-400'
                            : 'text-danger-600 dark:text-danger-400'
                        )}
                      >
                        <div className="flex items-center justify-end gap-1">
                          {priceChange?.isPositive ? (
                            <TrendingUp size={14} />
                          ) : (
                            <TrendingDown size={14} />
                          )}
                          {priceChange ? (
                            <>
                              {priceChange.isPositive ? '+' : ''}{formatPercent(priceChange.changePercent, 2)}
                            </>
                          ) : (
                            '-'
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-gray-600 dark:text-gray-400">
                        {price ? (
                          <>
                            {formatCurrency(price.bid)} / {formatCurrency(price.ask)}
                          </>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
