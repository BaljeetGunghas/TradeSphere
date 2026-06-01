'use client';

import React, { useEffect, useState } from 'react';
import { Users, TrendingUp, DollarSign, BarChart3, AlertCircle, CheckCircle } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle, Badge } from '@/components/UI';
import { useAsync } from '@/hooks/useAsync';
import { getAPIClient } from '@/lib/api';
import { useProviderAuthStore } from '@/lib/store';
import { formatNumber, formatCurrency, formatPercent, getStatusColor } from '@/lib/utils';
import { ProviderDashboard } from '@/types/provider';

interface MetricCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
}

function MetricCard({ title, value, icon, color, subtitle }: MetricCard) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
          {subtitle && <p className="text-xs mt-2 text-gray-500 dark:text-gray-400">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
      </CardBody>
    </Card>
  );
}

export default function DashboardPage() {
  const provider = useProviderAuthStore((state) => state.provider);
  const [dashboard, setDashboard] = useState<ProviderDashboard | null>(null);

  const { data, loading } = useAsync(async () => {
    if (!provider?.id) throw new Error('Provider not loaded');
    const api = getAPIClient();
    const response = await api.get(`/providers/${provider.id}/dashboard`);
    return response.data;
  });

  useEffect(() => {
    if (data) setDashboard(data);
  }, [data]);

  return (
    <Layout header={{ title: 'Dashboard', subtitle: 'Welcome back to your provider dashboard' }}>
      <div className="space-y-8">
        {/* Provider Status */}
        {provider && (
          <Card>
            <CardBody className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{provider.displayName}</h2>
                <p className="text-gray-500 dark:text-gray-400">Code: {provider.providerCode}</p>
              </div>
              <div className="flex gap-3">
                <Badge variant="success">{provider.status.toUpperCase()}</Badge>
                <Badge variant="info">{provider.subscriptionPlan}</Badge>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Active Clients"
            value={dashboard?.clientMetrics.activeClients || 0}
            icon={<Users className="text-white" size={24} />}
            color="bg-primary-600"
            subtitle={`of ${dashboard?.capacity.limit || 0} available`}
          />
          <MetricCard
            title="Total Commission"
            value={formatCurrency(dashboard?.commission.totalEarned || 0)}
            icon={<DollarSign className="text-white" size={24} />}
            color="bg-green-600"
          />
          <MetricCard
            title="Avg Client Return"
            value={formatPercent(dashboard?.clientMetrics.avgClientReturn || 0, 2)}
            icon={<TrendingUp className="text-white" size={24} />}
            color="bg-blue-600"
          />
          <MetricCard
            title="Capacity Usage"
            value={formatPercent(dashboard?.capacity.utilizationPercent || 0, 1)}
            icon={<BarChart3 className="text-white" size={24} />}
            color="bg-purple-600"
          />
        </div>

        {/* Capacity & Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users size={20} />
                Client Capacity
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Usage</span>
                  <span className="text-sm font-semibold">
                    {dashboard?.capacity.active} / {dashboard?.capacity.limit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-primary-600 h-3 rounded-full transition-all"
                    style={{ width: `${dashboard?.capacity.utilizationPercent || 0}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {dashboard?.capacity.available || 0} slots available
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 size={20} />
                Performance
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Rating</span>
                <span className="text-lg font-bold text-primary-600">
                  {formatNumber(dashboard?.performance.avgRating || 0, 1)} / 5
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Success Rate</span>
                <span className="text-lg font-bold text-success-600">
                  {formatPercent(dashboard?.performance.successRate || 0, 1)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Reviews</span>
                <span className="text-lg font-bold">{dashboard?.performance.totalReviews || 0}</span>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* KYC & Verification Status */}
        {provider && (
          <Card>
            <CardHeader>
              <CardTitle>Account Status</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30">
                    <CheckCircle className="text-primary-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Verification</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{provider.verificationStatus}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <AlertCircle className="text-blue-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">KYC Status</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{provider.kycStatus}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
                    <CheckCircle className="text-green-600" size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Verified</p>
                    <p className="font-semibold text-gray-900 dark:text-white">{provider.isVerified ? 'Yes' : 'No'}</p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
}
