'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useRealtimeOrders } from '@/hooks/realtime';
import { useSocket } from '@/context/SocketContext';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { formatCurrency, formatDateTime } from '@/lib/utils';

export function RealtimeOrdersTable() {
  const { orders } = useRealtimeOrders();
  const { isConnected } = useSocket();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Live Orders
          {isConnected && <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>}
        </CardTitle>
      </CardHeader>
      <CardBody>
        {orders.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              {isConnected ? 'No active orders' : 'Connecting to real-time updates...'}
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
                    Type
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                    Price
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-900 dark:text-white">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {order.symbol}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          order.side === 'BUY'
                            ? 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400'
                            : 'bg-danger-100 dark:bg-danger-900/30 text-danger-700 dark:text-danger-400'
                        }`}
                      >
                        {order.side}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{order.quantity}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                      {order.price ? formatCurrency(order.price) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          order.status === 'EXECUTED'
                            ? 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400'
                            : order.status === 'CANCELLED'
                            ? 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400'
                            : order.status === 'REJECTED'
                            ? 'bg-danger-100 dark:bg-danger-900/30 text-danger-700 dark:text-danger-400'
                            : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">
                      {formatDateTime(order.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
