'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Button, Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell, Badge } from '@/components/UI';
import { useAsync } from '@/hooks/useAsync';
import { getAPIClient } from '@/lib/api';
import { useProviderAuthStore } from '@/lib/store';
import { formatDate, formatCurrency, getRiskProfileColor, getStatusColor } from '@/lib/utils';
import { ProviderClientMapping, PaginatedResponse } from '@/types/provider';

export default function ClientsPage() {
  const provider = useProviderAuthStore((state) => state.provider);
  const [clients, setClients] = useState<ProviderClientMapping[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const { data, loading, refetch } = useAsync(async () => {
    if (!provider?.id) throw new Error('Provider not loaded');
    const api = getAPIClient();
    const response = await api.get<PaginatedResponse<ProviderClientMapping>>(
      `/mappings/provider/${provider.id}/clients`,
      { params: { limit: 50, offset: 0, search: searchQuery } }
    );
    return response.data;
  });

  useEffect(() => {
    if (data) setClients(data.data);
  }, [data]);

  return (
    <Layout
      header={{
        title: 'My Clients',
        subtitle: 'Manage your assigned clients and their performance',
        action: <Button size="md">
          <Plus size={18} />
          Add Client
        </Button>,
      }}
    >
      <div className="space-y-6">
        {/* Search */}
        <Card>
          <CardBody>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search clients..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Clients Table */}
        <Card>
          <CardHeader>
            <CardTitle>Client List</CardTitle>
          </CardHeader>
          <CardBody className="p-0">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Client ID</TableHeaderCell>
                  <TableHeaderCell>Status</TableHeaderCell>
                  <TableHeaderCell>Trades</TableHeaderCell>
                  <TableHeaderCell>Commission</TableHeaderCell>
                  <TableHeaderCell>Profit/Loss</TableHeaderCell>
                  <TableHeaderCell>Assigned</TableHeaderCell>
                  <TableHeaderCell>Action</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clients.length > 0 ? (
                  clients.map((mapping) => (
                    <TableRow key={mapping.id}>
                      <TableCell className="font-medium">{mapping.clientId.slice(0, 8)}</TableCell>
                      <TableCell>
                        <Badge variant={mapping.status === 'ACTIVE' ? 'success' : 'warning'}>
                          {mapping.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{mapping.statistics.totalTrades}</TableCell>
                      <TableCell>{formatCurrency(mapping.statistics.totalCommission)}</TableCell>
                      <TableCell>
                        <span className={mapping.statistics.clientProfitLoss >= 0 ? 'text-success-600' : 'text-danger-600'}>
                          {formatCurrency(mapping.statistics.clientProfitLoss)}
                        </span>
                      </TableCell>
                      <TableCell>{formatDate(mapping.createdAt)}</TableCell>
                      <TableCell>
                        <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                          View
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                      No clients assigned yet
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
}
