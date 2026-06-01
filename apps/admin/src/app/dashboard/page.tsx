'use client';

import React, { useEffect, useState } from 'react';
import { Users, Building2, CreditCard, TrendingUp, BarChart3, Server } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/UI';
import { DashboardStats } from '@/types/admin';
import { useAsync } from '@/hooks/useAsync';
import { getAPIClient } from '@/lib/api';
import { formatNumber, formatCurrency, formatPercent } from '@/lib/utils';

interface StatCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    positive: boolean;
  };
  color: string;
}

function StatCard({ title, value, icon, trend, color }: StatCard) {
  return (
    <Card>
      <CardBody className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
          {trend && (
            <p className={`text-xs mt-2 ${trend.positive ? 'text-success-600' : 'text-danger-600'}`}>
              {trend.positive ? '+' : '-'}{formatPercent(Math.abs(trend.value), 1)} vs last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
      </CardBody>
    </Card>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const { data, loading, error } = useAsync(async () => {
    const api = getAPIClient();
    const response = await api.get('/admin/stats');
    return response.data;
  });

  useEffect(() => {
    if (data) setStats(data);
  }, [data]);

  return (
    <Layout header={{ title: 'Dashboard', subtitle: 'Welcome back! Here is your platform overview.' }}>
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Users"
            value={formatNumber(stats?.totalUsers || 0)}
            icon={<Users className="text-white" size={24} />}
            color="bg-primary-600"
            trend={{ value: 12, positive: true }}
          />
          <StatCard
            title="Providers"
            value={formatNumber(stats?.totalProviders || 0)}
            icon={<Building2 className="text-white" size={24} />}
            color="bg-blue-600"
            trend={{ value: 5, positive: true }}
          />
          <StatCard
            title="Clients"
            value={formatNumber(stats?.totalClients || 0)}
            icon={<Users className="text-white" size={24} />}
            color="bg-purple-600"
          />
          <StatCard
            title="Active Subscriptions"
            value={formatNumber(stats?.activeSubscriptions || 0)}
            icon={<CreditCard className="text-white" size={24} />}
            color="bg-green-600"
            trend={{ value: 8, positive: true }}
          />
          <StatCard
            title="Total Trades"
            value={formatNumber(stats?.totalTrades || 0)}
            icon={<TrendingUp className="text-white" size={24} />}
            color="bg-orange-600"
          />
          <StatCard
            title="Trading Volume"
            value={formatCurrency(stats?.totalVolume || 0)}
            icon={<BarChart3 className="text-white" size={24} />}
            color="bg-indigo-600"
          />
        </div>

        {/* System Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server size={20} />
                System Performance
              </CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Uptime</span>
                  <span className="text-sm text-success-600">{formatPercent(stats?.systemUptime || 99.9, 2)}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-success-600 h-2 rounded-full"
                    style={{ width: `${stats?.systemUptime || 0}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Avg Response Time</span>
                  <span className="text-sm">{stats?.avgResponseTime || 0}ms</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${Math.min((stats?.avgResponseTime || 0) / 10, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Error Rate</span>
                  <span className="text-sm text-danger-600">{formatPercent(stats?.errorRate || 0.1, 2)}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-danger-600 h-2 rounded-full"
                    style={{ width: `${Math.min(stats?.errorRate || 0, 10)}%` }}
                  />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Platform Activity</CardTitle>
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Active Portfolios</span>
                  <span className="text-sm font-semibold">{formatNumber(stats?.activePortfolios || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Avg Portfolio Return</span>
                  <span className="text-sm font-semibold text-success-600">
                    {formatPercent(stats?.avgPortfolioReturn || 0, 2)}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
