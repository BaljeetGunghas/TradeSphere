'use client';

import React, { useState } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { Search } from 'lucide-react';
import { useSearchInstruments } from '@/hooks/api';
import { TableSkeleton } from '@/components/Skeletons';
import { formatNumber } from '@/lib/utils';

export default function MarketPage() {
  const [query, setQuery] = useState('');
  const { data: instruments = [], isLoading } = useSearchInstruments(query ? { query, limit: 20 } : undefined);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <Layout
      header={{
        title: 'Market',
        subtitle: 'Browse instruments and market data',
      }}
    >
      <div className="space-y-6">
        <Card>
          <CardBody>
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search instruments..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="input pl-10 w-full"
                />
              </div>
            </form>
          </CardBody>
        </Card>

        {isLoading ? (
          <TableSkeleton rows={10} />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                {query ? `Search Results (${instruments.length})` : 'Popular Instruments'}
              </CardTitle>
            </CardHeader>
            <CardBody>
              {instruments.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 dark:text-gray-400">
                    {query ? 'No instruments found' : 'Start searching for instruments'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Symbol
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Exchange
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">
                          Type
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {instruments.map((instrument) => (
                        <tr key={`${instrument.symbol}-${instrument.exchange}`} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                          <td className="px-4 py-3 text-sm font-bold text-gray-900 dark:text-white">
                            {instrument.symbol}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {instrument.name}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {instrument.exchange}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {instrument.type}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
}
